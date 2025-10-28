import { HttpService } from "@nestjs/axios";
import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { Logger } from "nestjs-pino";
import { DataSource, EntityManager, LessThanOrEqual } from "typeorm";
import { firstValueFrom } from "rxjs";
import { v4 as uuid } from "uuid";
import { User } from "src/database/entities/user.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { Wallet } from "src/database/entities/wallet.entity";
import { Application } from "src/database/entities/application.entity";
import * as microtime from "microtime";
import { TransactionHeader } from "src/database/entities/transaction.header.entity";
import { ClientProxy, RpcException } from "@nestjs/microservices";
import {
  dateFormat,
  getCurrentBalance,
  getTransactionFee,
  numberFormat,
} from "src/utils/helper.functions";
import * as moment from "moment";
import { Aggregator } from "src/database/entities/aggregator.entity";
import { UserConfig } from "src/database/entities/user.config.entity";
import * as qs from "qs";
import { HttpStatusCode } from "axios";
import { Merchant } from "src/database/entities/merchant.entity";
import { RunningBalance } from "src/database/entities/running.balance.entity";
import { Notifications } from "src/database/entities/notifications.entity";
import { NOTIFICATION_QUEUE, SEND_PRIVATE_NOTIFICATION_TO_QUEUE } from "src/constants";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { TraxionrightService } from "./traxionright.service";

@Injectable()
export class UnionbankService {
  private AUTH_HEADER;
  private UB_URL;
  private CLIENT_ID;
  private CLIENT_SECRET;
  private PARTNER_ID;
  private USERNAME;
  private PASSWORD;
  private banks;
  private tokenData;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
    @Inject("INTERNAL_SERVICE")
    private readonly client: ClientProxy,
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly notificationQueue: Queue,
    private readonly logger: Logger,
    private readonly traxionrightService: TraxionrightService,
  ) {
    this.UB_URL = process.env.UB_URL;
    this.CLIENT_ID = process.env.UB_CLIENT_ID;
    this.CLIENT_SECRET = process.env.UB_CLIENT_SECRET;
    this.PARTNER_ID = process.env.UB_PARTNER_ID;
    this.USERNAME = process.env.UB_USERNAME;
    this.PASSWORD = process.env.UB_PASSWORD;
  }

  // default pesonet
  async authenticate(scope = "pesonet") {
    try {
      let headers = {
        accept: "application/json",
        "content-type": "application/x-www-form-urlencoded",
      };
      let data = {
        grant_type: "password",
        client_id: this.CLIENT_ID,
        username: this.USERNAME,
        password: this.PASSWORD,
        scope: scope == "pesonet" ? "transfers_pesonet" : scope,
      };

      let url = this.UB_URL + "/partners/v1/oauth2/token";
      try {
        const response = await firstValueFrom(
          this.httpService.post(url, qs.stringify(data), { headers: headers })
        );

        if (response.status === HttpStatus.OK) {
          this.tokenData = response.data;
        }
      } catch (error) {
        throw error;
      }

      // initially set to pesonet TODO: confirm if we will still be using UB instapay
      let bankScope = scope != "instapay" ? "pesonet" : "instapay";
      let banksUrl = this.UB_URL + "/partners/v3/" + bankScope + "/banks";
      let banksHeaders = {
        accept: "application/json",
        "content-type": "application/json",
        "x-ibm-client-id": this.CLIENT_ID,
        "x-ibm-client-secret": this.CLIENT_SECRET,
        "x-partner-id": this.PARTNER_ID,
      };

      try {
        const response = await firstValueFrom(
          this.httpService.get(banksUrl, { headers: banksHeaders })
        );

        if (response.status === HttpStatus.OK) {
          this.banks = response.data["records"];
        }
      } catch (error) {
        throw error;
      }

      // build auth header
      this.AUTH_HEADER = {
        accept: "application/json",
        "content-type": "application/json",
        authorization: "Bearer " + this.tokenData["access_token"],
        "x-ibm-client-id": this.CLIENT_ID,
        "x-ibm-client-secret": this.CLIENT_SECRET,
        "x-partner-id": this.PARTNER_ID,
      };
    } catch (error) {
      this.logger.debug(
        { params: { ubAuth: true }, error },
        "Error encountered when initiating fund transfer transaction: " +
        error.message,
        "TraxionPay Service"
      );

      throw new RpcException({
        data: { params: { ubAuth: true }, error },
        statusCode: HttpStatusCode.BadRequest,
        code: 4090,
        message:
          "Error encountered when initiating fund transfer transaction: " +
          error.message,
      });
    }
  }

  async queryPendingTransactions(params) {
    const aggregatorRepository = this.dataSource.getRepository(Aggregator);
    const transactionDetailsRepository =
      this.dataSource.getRepository(TransactionDetails);
    const aggregator = await aggregatorRepository.findOneByOrFail({
      code: params.aggregatorCode ?? "UNB",
    });
    if (!aggregator) {
      this.logger.error(
        { params },
        "Updating Unionbank pending transactions error encountered: Aggregator ID not found.",
        "Queue Service - Unionbank"
      );
    }

    // UB maturity time is 15 minutes
    const fifteenMinutesAgo = moment().subtract(15, "minutes").toDate();
    let pendingTransactions = await transactionDetailsRepository.find({
      where: {
        aggregatorId: aggregator.id,
        dateTimeCreated: LessThanOrEqual(fifteenMinutesAgo),
        status: 0,
      },
    });

    if (pendingTransactions && pendingTransactions.length > 0) {
      pendingTransactions.forEach((element) => {
        this.updatePendingTransaction(
          element.id,
          element.transactionReferenceNumber,
          element.aggregatorReferenceNumber
        );
      });
    } else {
      this.logger.debug(
        { datetime: new Date(), ...params },
        "No pending Unionbank transactions found.",
        "Queue Service - Unionbank"
      );
    }
  }

  async updatePendingTransaction(
    transactionId: number,
    transactionReferenceNumber: string,
    aggregatorReferenceNumber: string
  ) {
    await this.authenticate();

    let url =
      this.UB_URL +
      "/partners/v3/pesonet/transfers/single/" +
      aggregatorReferenceNumber;

    try {
      const response = await firstValueFrom(
        this.httpService.get(url, { headers: this.AUTH_HEADER })
      );

      if (response.status === HttpStatus.OK) {
        const responseData = response.data;
        let status = 0;
        if (responseData?.record?.code == "TS") {
          status = 1;
          await this.successfulTransaction(aggregatorReferenceNumber);
        }

        if (responseData?.record?.code == "TF") {
          status = 2;

          await this.failedTransaction(transactionId, responseData, transactionReferenceNumber);
        }

        /* TODO: send a callback message to the creator of the transaction via CASH OUT CALLBACK URL */
        this.sendNotificationToTransactionCreator(transactionId, status);
        /* TODO: PayMe integration *callbacks* */
      }
    } catch (error) {
      this.logger.error(
        { transactionId: transactionReferenceNumber, ...error },
        "Error posting to Unionbank Order Query API. Error: " + error.message,
        "Queue Service - Unionbank (pending txns)"
      );
    }
  }

  async creditToWalletWithLedgerEntry(
    manager: EntityManager,
    transactionDetailsId: number,
    creditToWallet: Wallet,
    creditAmount: number,
    totalTransactionFee: number = 0
  ) {
    let currentBalance = Number(creditToWallet.currentBalance);
    let totalCredit = Number(creditAmount);
    if (totalTransactionFee) {
      totalCredit += Number(totalTransactionFee);
      // create a ledger entry
      await this.dataSource.query(
        `INSERT INTO Ledger 
          (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
          VALUES (@0, @1, @2, @3, @4)`,
        [transactionDetailsId, creditToWallet.id, Math.round(totalTransactionFee), 'cr', new Date()]
      );
      /*
      await manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: creditToWallet.id,
        amount: Math.round(totalTransactionFee),
        creditDebit: "cr",
        dateTimeCreated: new Date(),
      });
      */
    }
    this.logger.debug(
      { currentBalance, creditAmount },
      "Crediting to wallet: " + creditToWallet.accountNumber,
      "Unionbank Service"
    );
    const result = await manager.createQueryBuilder()
      .update(Wallet)
      .set({ currentBalance: () => `"currentBalance" + :amount` })
      .where("id = :id", { id: creditToWallet.id, amount: Math.round(totalCredit) })
      .returning(["currentBalance"])
      .execute();

    // create a running balance entry
    await this.dataSource.getRepository(RunningBalance).insert({
      transactionId: transactionDetailsId,
      walletId: creditToWallet.id,
      amount: Math.round(totalCredit),
      ending: result.raw[0].CurrentBalance,
    });

    // create a ledger entry
    await this.dataSource.query(
      `INSERT INTO Ledger 
          (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
          VALUES (@0, @1, @2, @3, @4)`,
      [transactionDetailsId, creditToWallet.id, Math.round(creditAmount), 'cr', new Date()]
    );
    /*
    await manager.getRepository(Ledger).insert({
      transactionId: transactionDetailsId,
      walletId: creditToWallet.id,
      amount: Math.round(creditAmount),
      creditDebit: "cr",
      dateTimeCreated: new Date(),
    });
    */
  }

  async debitFromWalletWithLedgerEntry(
    manager: EntityManager,
    transactionDetailsId: number,
    debitFromWallet: Wallet,
    debitAmount: number,
    totalTransactionFee: number = 0
  ) {
    let currentBalance = Number(debitFromWallet.currentBalance);
    let total_debit = Number(debitAmount);
    if (totalTransactionFee) {
      total_debit += Number(totalTransactionFee);
      // create a ledger entry
      await this.dataSource.query(
        `INSERT INTO Ledger 
          (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
          VALUES (@0, @1, @2, @3, @4)`,
        [transactionDetailsId, debitFromWallet.id, Math.round(totalTransactionFee), 'dr', new Date()]
      );
      /*
      await manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: debitFromWallet.id,
        amount: Math.round(totalTransactionFee),
        creditDebit: "dr",
        dateTimeCreated: new Date(),
      });
      */
    }
    if (currentBalance < total_debit) {
      this.logger.debug(
        { debitFromWallet },
        "Account to be debited does not have enough balance to proceed with the transaction.",
        "Unionbank Service"
      );
    }
    this.logger.debug(
      { currentBalance, total_debit },
      "Debiting from wallet: " + debitFromWallet.accountNumber,
      "Unionbank Service"
    );
    // use atomic updates
    const result = await manager.createQueryBuilder()
      .update(Wallet)
      .set({ currentBalance: () => `"currentBalance" - :amount` })
      .where("id = :id", { id: debitFromWallet.id, amount: Math.round(total_debit) })
      .andWhere('currentBalance >= :debit_amount', { debit_amount: Math.round(total_debit) })
      .returning(["currentBalance"])
      .execute();

    if (result.affected === 0) {
      throw new RpcException({
        data: { transactionId: transactionDetailsId },
        statusCode: HttpStatusCode.NotModified,
        code: 409090,
        message: 'Consurrency conflict or Insufficient fund in wallet ID: ' + debitFromWallet.id
      });
    }

    // create a running balance entry
    await this.dataSource.getRepository(RunningBalance).insert({
      transactionId: transactionDetailsId,
      walletId: debitFromWallet.id,
      amount: Math.round(total_debit),
      ending: result.raw[0].CurrentBalance,
    });

    // create a ledger entry
    await this.dataSource.query(
      `INSERT INTO Ledger 
          (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
          VALUES (@0, @1, @2, @3, @4)`,
      [transactionDetailsId, debitFromWallet.id, Math.round(debitAmount), 'dr', new Date()]
    );
    /*
    await manager.getRepository(Ledger).insert({
      transactionId: transactionDetailsId,
      walletId: debitFromWallet.id,
      amount: Math.round(debitAmount),
      creditDebit: "dr",
      dateTimeCreated: new Date(),
    });
    */
  }

  async successfulTransaction(aggregatorReferenceNumber: string) {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    try {
      let transactionDetailsRepo =
        runner.manager.getRepository(TransactionDetails);
      let walletRepo = runner.manager.getRepository(Wallet);
      const transaction = await transactionDetailsRepo.findOne({
        where: { aggregatorReferenceNumber: aggregatorReferenceNumber },
        relations: {
          batchReference: true,
        },
      });

      if (transaction) {
        // update to successful, not receiving so just update wallet with ledger entries
        await transactionDetailsRepo.update(
          { id: transaction.id },
          { status: 1, dateTimeStatusUpdated: new Date() }
        );
        // update ledger and wallet, this is not receiving, so only update if debitfromwalletid is present
        const debitFromWallet = await walletRepo.findOneBy({
          id: transaction.debitFromWalletId,
        });

        let amount = Number(transaction.transactionAmount) - Number(transaction.transactionFee);
        if (debitFromWallet) {
          await this.debitFromWalletWithLedgerEntry(
            runner.manager,
            transaction.id,
            debitFromWallet,
            amount,
            transaction.transactionFee
          );

          const transactionFee = await getTransactionFee(
            this.dataSource.manager,
            {
              amount: amount,
              institutionId: transaction.institutionId,
              transactionCodeId: Number(transaction.batchReference.transactionCodeId),
              transactionCode: null,
              applicationId: transaction.batchReference.applicationId,
              userId: transaction.batchReference.createdByUserId,
              merchantId: null,
            }
          );
          // credit merchant share
          if (transactionFee?.['merchantId'] && Number(transactionFee['merchantShare'])) {
            const merchant = await runner.manager.getRepository(Merchant).findOne({
              where: { id: transactionFee?.['merchantId'] },
              relations: {
                person: {
                  wallets: true,
                },
              },
            });
            if (merchant?.person?.wallets) {
              await this.creditToWalletWithLedgerEntry(
                runner.manager,
                transaction.id,
                merchant.person.wallets[0],
                Number(transactionFee['merchantShare'])
              );
            }
          }

          let transactionDate = new Date();
          const masterRunner = this.dataSource.createQueryRunner('master');
          await masterRunner.connect();
          const newRecipientBalance = await getCurrentBalance(
            masterRunner.manager, 
            debitFromWallet.id
          );
          await masterRunner.release();
          
          const new_recipient_balance_amount = await numberFormat(
            newRecipientBalance / 100
          );
          const peso_amount = await numberFormat(amount);
          const transfer_date = await dateFormat(transactionDate);

          let account = await runner.manager
            .getRepository(User)
            .createQueryBuilder("u")
            .innerJoin("u.person", "p")
            .leftJoin("p.personContacts", "pc")
            .leftJoin("p.wallets", "w")
            .where("w.accountNumber = :accountNumber", {
              accountNumber: debitFromWallet.accountNumber,
            })
            .select([
              "w.id as walletId",
              "p.id as personId",
              "p.personCode as personCode",
              "p.kycStatus as kycStatus",
              "u.id as userId",
            ])
            .getRawOne();

          let header = await runner.manager
            .getRepository(TransactionHeader)
            .findOneBy({ id: transaction.batchReferenceId });

          // inform recipient of the transaction via WebSockets
          let notification_id;
          const notificationInsert = await this.dataSource.query(
            `INSERT INTO Notifications 
            (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
            OUTPUT INSERTED."ID"
            VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
            [
              header.applicationId || 1,
              account.personCode.toLowerCase(),
              'message',
              "Fund Transfer Notification",
              `You have sent PHP ${peso_amount} last ${transfer_date} with Ref. No.: ${transaction.transactionReferenceNumber}. Your new balance is PHP ${new_recipient_balance_amount}.`,
              null,
              null,
              false,
              new Date()
            ]
          );
          notification_id = notificationInsert[0]?.ID;
          const jobId = `${notification_id}:${microtime.now()}`;
          await this.notificationQueue.add(SEND_PRIVATE_NOTIFICATION_TO_QUEUE, {
            notificationId: notification_id
          }, {
            jobId: jobId,
            priority: 10,
            removeOnComplete: true
          });
        }
      }

      await runner.commitTransaction();

      // update traxionright state
      await this.traxionrightService.updateTransactionState({
        transactionId: transaction.transactionReferenceNumber,
        state: "SUCCESSFUL",
      });
    } catch (error) {
      this.logger.error(
        { aggregatorReferenceNumber },
        "An error occurred while processing Unionbank success transaction. " +
        error.message,
        "Queue Service - Unionbank"
      );
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
    }
  }

  // TODO: migrate to helper functions
  async failedTransaction(transactionId, responsePayloadFromAggregator, transactionReferenceNumber = null) {
    await this.dataSource.getRepository(TransactionDetails).update(
      { id: transactionId },
      {
        status: -1,
        responsePayloadFromAggregator: JSON.stringify(
          responsePayloadFromAggregator
        ),
      }
    );

    // update traxionright state
    await this.traxionrightService.updateTransactionState({
      transactionId: transactionReferenceNumber,
      state: "REVERSED",
    });

    // simply update the status as failed
    return 1;
    /*
    let transaction = await this.dataSource
      .getRepository(TransactionDetails)
      .createQueryBuilder("td")
      .innerJoinAndSelect("td.batchReference", "batchReference")
      .innerJoinAndSelect("batchReference.transactionCode", "transactionCode")
      .innerJoinAndSelect("td.debitFromWallet", "debitFromWallet")
      .innerJoinAndSelect("td.creditToWallet", "creditToWallet")
      .where({ id: transactionId })
      .getOne();

    let batchReferenceNumber = uuid();
    let referenceNumber = await this.generateTransactionReferenceNumber(
      transaction.batchReference.applicationId
    );

    const transactionCode = await this.dataSource
      .getRepository(TransactionCode)
      .findOneBy({
        transactionCode:
          "R" + transaction.batchReference.transactionCode.transactionCode,
      });

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    try {
      const createdDate = new Date();
      let headerId;
      let transactionDetailsId;
      await runner.manager
        .getRepository(TransactionHeader)
        .insert({
          batchReferenceNumber: batchReferenceNumber,
          transactionCodeId: transactionCode.id,
          tenderId: transaction.batchReference.tenderId,
          applicationId: transaction.batchReference.applicationId,
          transactionDate: createdDate,
          createdByUserId: transaction.batchReference.createdByUserId,
          dateTimeCreated: createdDate,
        })
        .then((result) => {
          headerId = result.raw[0].ID;
        });

      await runner.manager
        .getRepository(TransactionDetails)
        .insert({
          batchReferenceId: headerId,
          transactionReferenceNumber: referenceNumber,
          institutionId: transaction.institutionId,
          aggregatorId: transaction.aggregatorId,
          integratorReferenceNumber: transaction.integratorReferenceNumber,
          aggregatorReferenceNumber: transaction.aggregatorReferenceNumber,
          transactionAmount: transaction.transactionAmount,
          creditToWalletId: transaction.debitFromWalletId,
          debitFromWalletId: transaction.creditToWalletId,
          transactionFee: transaction.transactionFee,
          status: 1,
          requestPayloadToAggregator: JSON.stringify({
            transactionId,
            responsePayloadFromAggregator,
            status: "reversal",
          }),
          dateTimeCreated: createdDate,
        })
        .then((result) => {
          transactionDetailsId = result.raw[0].ID;
        });

      // debit and credit
      // update wallet now since this is a direct txn and is presumed successful

      if (transaction.debitFromWallet) {
        //amount
        await this.creditToWalletWithLedgerEntry(
          runner.manager,
          transactionDetailsId,
          transaction.debitFromWallet,
          transaction.transactionAmount,
          transaction.transactionFee
        );
      }

      if (transaction.creditToWallet) {
        // amount & Fee
        await this.debitFromWalletWithLedgerEntry(
          runner.manager,
          transactionDetailsId,
          transaction.creditToWallet,
          transaction.transactionAmount,
          transaction.transactionFee
        );
      }

      await runner.commitTransaction();
    } catch (error) {
      this.logger.debug(
        {
          transactionDetails: { transactionId, responsePayloadFromAggregator },
          error,
        },
        "Error encountered when initiating fund transfer transaction: " +
          error.message,
        "TraxionPay Service"
      );
      await runner.rollbackTransaction();
      throw new RpcException({
        data: { 
            transactionDetails: { transactionId, responsePayloadFromAggregator }, error },
        statusCode: HttpStatusCode.BadRequest,
        code: 4091,
        message: error.message,
      });
    } finally {
      await runner.release();
    }
    */
  }

  async toBase36BigInt(num: bigint): Promise<string> {
    if (num === 0n) return "0";
    const base36Chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result = "";
    while (num > 0n) {
      const remainder = Number(num % 36n);
      result = base36Chars[remainder] + result;
      num = num / 36n;
    }
    return result;
  }

  async generateTransactionReferenceNumber(
    ApplicationID: number
  ): Promise<string> {
    const applicationRepository = this.dataSource.getRepository(Application);
    try {
      const application = await applicationRepository.findOneBy({
        id: ApplicationID,
      });
      if (!application) {
        this.logger.error(
          application,
          "Application details not found.",
          "Helper Function"
        );
        throw new RpcException({
          code: HttpStatusCode.NotFound,
          statusCode: HttpStatusCode.NotFound,
          message: "Application not found.",
          data: { id: ApplicationID },
        });
      }
      let seconds = await this.toBase36BigInt(BigInt(microtime.now()));
      return `${application.code2}${seconds}`;
    } catch (error) {
      this.logger.error(
        error,
        "Error generating transaction reference number",
        "Helper Function"
      );
      throw new RpcException({
        code: HttpStatusCode.NotFound,
        statusCode: HttpStatusCode.NotFound,
        message: "Application not found. " + error.message,
        data: { id: ApplicationID },
      });
    }
  }

  async sendNotificationToTransactionCreator(
    transactionId: number,
    status: number
  ) {
    this.logger.debug(
      { transactionId: transactionId },
      "Sending transaction notification to transaction creator",
      "Queue Service - Unionbank"
    );
    const creator = await this.dataSource
      .getRepository(TransactionDetails)
      .createQueryBuilder("td")
      .innerJoin("td.batchReference", "th")
      .select([
        "th.createdByUserId as userId",
        "td.aggregatorReferenceNumber",
        "td.integratorReferenceNumber",
        "td.transactionReferenceNumber",
        "td.transactionAmount",
        "td.transactionFee",
      ])
      .where({
        id: transactionId,
      })
      .getRawOne();

    if (creator && creator.userId) {
      /* get notif url if present */
      const userConfig = await this.dataSource
        .getRepository(UserConfig)
        .findOneBy({
          userId: creator.userId,
          key: "CASH_OUT_CALLBACK_URL",
        });

      if (userConfig && userConfig.value) {
        const url = userConfig.value;
        let payload = {
          merchantTransactionNumber: creator.integratorReferenceNumber,
          aggregatorReferenceNumber: creator.aggregatorReferenceNumber,
          status,
          amount: (creator.transactionAmount - creator.transactionFee) / 100,
        };
        const response = await firstValueFrom(
          this.httpService.post(url, JSON.stringify(payload), {
            headers: { "content-type": "application/json" },
            timeout: 30000,
          })
        );
        /* TODO: client is required to return a response immediately, do an incremental back-off when no response is received after 30 seconds */
        this.logger.debug(
          { transactionId: transactionId, ...response },
          "Merchant notification webhok response sent.",
          "Queue Service - Unionbank"
        );
      }
    }
  }
}
