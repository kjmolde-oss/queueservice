import { HttpService } from "@nestjs/axios";
import { Inject, Injectable } from "@nestjs/common";
import { readFileSync } from "fs";
import { parseKey, parsePrivateKey } from 'sshpk';
import { Logger } from "nestjs-pino";
import { resolve } from "path";
import { verify } from "crypto";
import { ClientProxy, RpcException } from "@nestjs/microservices";
import { HttpStatusCode } from "axios";
import { InjectDataSource } from "@nestjs/typeorm";
import { Brackets, DataSource, EntityManager } from "typeorm";
import { ServiceQueueTasks } from "src/database/entities/service.queue.tasks.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { TransactionFeeBreakdown } from "src/database/entities/transaction.fee.breakdown.entity";
import { User } from "src/database/entities/user.entity";
import { Wallet } from "src/database/entities/wallet.entity";
import { dateFormat, getCurrentBalance, getTransactionFee, numberFormat } from "src/utils/helper.functions";
import { Person } from "src/database/entities/person.entity";
import { TransactionHeader } from "src/database/entities/transaction.header.entity";
import { TransactionFee } from "src/database/entities/transaction.fee.entity"
import * as crypto from 'crypto';
import { RunningBalance } from "src/database/entities/running.balance.entity";
import { Merchant } from "src/database/entities/merchant.entity";
import { Notifications } from "src/database/entities/notifications.entity";
import * as microtime from "microtime";
import { NOTIFICATION_QUEUE, SEND_PRIVATE_NOTIFICATION_TO_QUEUE, SEND_WEBHOOK_NOTIFICATION_TO_QUEUE } from "src/constants";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { TraxionrightService } from "./traxionright.service";

@Injectable()
export class DragonPayService {
  private DRAGONPAY_ID;
  private DRAGONPAY_SECRET;
  private DRAGONPAY_URL;
  private DRAGONPAY_REST_URL;
  private DRAGONPAY_CASHOUT_ID;
  private DRAGONPAY_CASHOUT_SECRET;
  private DRAGONPAY_CASHOUT_URL;
  private DRAGONPAY_CASHOUT_REST_URL;
  private AUTH_TOKEN;
  private AUTH_HEADER;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @Inject('INTERNAL_SERVICE')
    private readonly client: ClientProxy,
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly notificationQueue: Queue,
    private readonly httpService: HttpService,
    private readonly logger: Logger,
    private readonly traxionrightService: TraxionrightService,
  ) {
    this.DRAGONPAY_ID = process.env.DRAGONPAY_CASHIN_ID;
    this.DRAGONPAY_SECRET = process.env.DRAGONPAY_CASHIN_SECRET;
    this.DRAGONPAY_URL = process.env.DRAGONPAY_CASHIN_URL;
    this.DRAGONPAY_REST_URL = process.env.DRAGONPAY_CASHIN_REST_URL;

    this.DRAGONPAY_CASHOUT_ID = process.env.DRAGONPAY_CASHOUT_ID;
    this.DRAGONPAY_CASHOUT_SECRET = process.env.DRAGONPAY_CASHOUT_SECRET;
    this.DRAGONPAY_CASHOUT_URL = process.env.DRAGONPAY_CASHOUT_URL;
    this.DRAGONPAY_CASHOUT_REST_URL = process.env.DRAGONPAY_CASHOUT_REST_URL;

    let rawToken = this.DRAGONPAY_ID + ':' + this.DRAGONPAY_SECRET;
    this.AUTH_TOKEN = Buffer.from(rawToken).toString('base64');
    this.AUTH_HEADER = {
      Authorization: `Basic ${this.AUTH_TOKEN}`,
      'Content-Type': 'application/json',
    };
  }

  async processCashInNotification(params) {
    // check digest
    let merchantSecret = this.DRAGONPAY_SECRET;
    let transactionId = params.txnid;
    await this.verifySignature({ ...params, transactionId, merchantSecret });

    // check if failed or successful
    if (params.status === "P") {
      return true;
    } else if (params.status === "S") {
      return await this.successfulTransaction(transactionId, params, "CASH_IN");
    } else {
      return await this.updateTransactionStatus(transactionId, params);
    }
  }

  async processCashOutNotification(params) {
    // check digest
    let merchantSecret = this.DRAGONPAY_CASHOUT_SECRET;
    let transactionId = params.merchantTxnId;
    await this.verifySignature({ ...params, transactionId, merchantSecret });

    // check if failed or successful
    if (params.status === "P") {
      return true;
    } else if (params.status === "S") {
      return await this.successfulTransaction(
        transactionId,
        params,
        "CASH_OUT"
      );
    } else {
      return await this.updateTransactionStatus(transactionId, params);
    }
  }

  async verifySignature(params) {
    // utilize both refno (cashin) and refNo (cashout)
    const { transactionId, refno, refNo, status, message, merchantSecret, digest } =
      params;

    // check digest
    let toHash = `${transactionId}:${refno ?? refNo}:${status}:${message}:${merchantSecret}`;
    let secureHash = crypto.createHash("sha1").update(toHash).digest("hex");

    if (secureHash !== digest) {
      delete params?.merchantSecret; // do not log secret key
      throw new RpcException({
        data: { ...params, secureHash },
        statusCode: HttpStatusCode.BadRequest,
        code: 4090,
        message:
          "DragonPay transacion with ID: " +
          transactionId +
          " cannot be verified. Aborting. ",
      });
    }

    return true;
  }

  async successfulTransaction(transactionId: string, params, type = 'CASH_IN') {
    this.logger.debug(
      { transactionId: transactionId, ...params },
      'Successful transaction received',
      'Queue Service - DragonPay'
    );

    let merchantDetails, account;

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    this.logger.debug(
      { transactionId: transactionId },
      'Start update transaction',
      'Queue Service - DragonPay'
    );
    try {

      // update transaction as successful
      let transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);
      let ledgerRepository = runner.manager.getRepository(Ledger);
      let walletRepository = runner.manager.getRepository(Wallet);
      let feesBreakdownRepository = runner.manager.getRepository(TransactionFeeBreakdown);
      let personRepository = runner.manager.getRepository(Person);
      let batchRepository = runner.manager.getRepository(TransactionHeader);
      let transactionFeeRepository = runner.manager.getRepository(TransactionFee);
      let merchantRepository = runner.manager.getRepository(Merchant);

      const transaction = await transactionDetailsRepo.findOneBy({ aggregatorReferenceNumber: params?.refno ?? params?.refNo });

      if (!transaction) {
        throw new RpcException({
          data: { transactionId: transactionId, ...transaction },
          statusCode: HttpStatusCode.BadRequest,
          code: 4090,
          message: 'DragonPay transacion with ID: ' + transactionId + ' not found. Aborting. '
        });
      }

      const transactionHeader = await batchRepository.findOneBy({ id: transaction.batchReferenceId });

      // sanity check 
      if (transaction.status === 1) {
        throw new RpcException({
          data: { transactionId: transactionId, ...transaction },
          statusCode: HttpStatusCode.BadRequest,
          code: 4090,
          message: 'DragonPay transacion with ID: ' + transactionId + ' already updated. Aborting. '
        });
      }

      let creditToWallet: Wallet, debitFromWallet: Wallet;
      let creditAmount: number = 0, debitAmount: number = 0;
      let transactionDate = new Date();

      this.logger.debug(
        { transactionId: transactionId, ...transaction },
        'Committing transaction - transaction found - ',
        'Queue Service - DragonPay'
      );

      if (transaction.creditToWalletId) {
        creditToWallet = await walletRepository.findOneByOrFail({ id: transaction.creditToWalletId });
        await ledgerRepository.insert({
          transactionId: transaction.id,
          walletId: transaction.creditToWalletId,
          amount: (Number(transaction.transactionAmount) - Number(transaction.transactionFee)),
          creditDebit: 'cr',
          dateTimeCreated: transactionDate
        });
        creditAmount += (Number(transaction.transactionAmount) - Number(transaction.transactionFee));
      }

      if (transaction.debitFromWalletId) {
        debitFromWallet = await walletRepository.findOneByOrFail({ id: transaction.debitFromWalletId });
        await ledgerRepository.insert({
          transactionId: transaction.id,
          walletId: transaction.debitFromWalletId,
          amount: (Number(transaction.transactionAmount) - Number(transaction.transactionFee)),
          creditDebit: 'dr',
          dateTimeCreated: transactionDate
        });
        // also debit the transaction fee
        if (transaction.transactionFee) {
          await ledgerRepository.insert({
            transactionId: transaction.id,
            walletId: transaction.debitFromWalletId,
            amount: Number(transaction.transactionFee),
            creditDebit: 'dr',
            dateTimeCreated: transactionDate
          });
        }
        debitAmount += Number(transaction.transactionAmount);
      }

      //Credit to wallet with Ledger Entry the Merchant Share
      const transactionFee = await getTransactionFee(
        this.dataSource.manager,
        {
          amount: (Number(transaction.transactionAmount) - Number(transaction.transactionFee)),
          institutionId: transaction.institutionId,
          transactionCodeId: Number(transactionHeader.transactionCodeId),
          transactionCode: null,
          applicationId: transactionHeader.applicationId,
          userId: transactionHeader.createdByUserId,
          merchantId: null,
        }
      );

      if (transactionFee) {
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
      }

      // create ledger entries from breakdown of fees
      let fees = await feesBreakdownRepository.findBy({
        transactionId: transaction.id
      });
      if (fees) {
        for (let fee of fees) {
          let qb = runner.manager.getRepository(User)
            .createQueryBuilder('u')
            .innerJoin('u.person', 'p')
            .leftJoin('p.personContacts', 'pc')
            .leftJoin('p.wallets', 'w');

          if (fee.account.length != 16) {
            qb.where('pc.value = :value', { value: fee.account })
              .andWhere('pc.isActive = :isActive', { isActive: true })
              .andWhere('pc.isPrimary = :isPrimary', { isPrimary: true })
          } else {
            qb.where('pc.value = :value', { value: fee.account })
          }

          qb.select([
            'w.id as walletId',
            'p.id as personId'
          ]);

          account = await qb.getRawOne();

          if (account) {
            await ledgerRepository.insert({
              transactionId: transaction.id,
              walletId: account.walletId,
              amount: Number(fee.feeValue),
              creditDebit: 'cr',
              dateTimeCreated: transactionDate
            });

            const result = await runner.manager.createQueryBuilder()
              .update(Wallet)
              .set({ currentBalance: () => `"currentBalance" + :amount` })
              .where("id = :id", { id: account.walletId, amount: Math.round(fee.feeValue) })
              .execute();

            // create a running balance entry
            await this.dataSource.getRepository(RunningBalance).insert({
              transactionId: transaction.id,
              walletId: account.walletId,
              amount: Math.round(fee.feeValue),
              ending: result.raw[0].CurrentBalance,
            });
          }
        }
      }

      if (transaction.creditToWalletId) {
        const updateResult = await runner.manager.createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" + :amount` })
          .where("id = :id", { id: transaction.creditToWalletId, amount: Math.round(creditAmount) })
          .returning(['currentBalance'])
          .execute();

        // create a running balance entry
        await this.dataSource.getRepository(RunningBalance).insert({
          transactionId: transaction.id,
          walletId: transaction.creditToWalletId,
          amount: Math.round(creditAmount),
          ending: updateResult.raw[0].CurrentBalance,
        });
      }

      if (transaction.debitFromWalletId) {
        const debitResult = await runner.manager.createQueryBuilder()

          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" - :amount` })
          .where("id = :id", { id: transaction.debitFromWalletId, amount: Math.round(debitAmount) })
          .andWhere('currentBalance >= :debit_amount', { debit_amount: Math.round(debitAmount) })
          .returning(['currentBalance'])
          .execute();

        if (debitResult.affected === 0) {
          throw new RpcException({
            data: { transactionId: transactionId, ...transaction },
            statusCode: HttpStatusCode.NotModified,
            code: 409090,
            message: 'Concurrency conflict or Insufficient fund in wallet ID: ' + transaction.debitFromWalletId
          });
        }

        // create a running balance entry
        await this.dataSource.getRepository(RunningBalance).insert({
          transactionId: transaction.id,
          walletId: transaction.debitFromWalletId,
          amount: Math.round(debitAmount),
          ending: debitResult.raw[0].CurrentBalance,
        });
      }


      const ownerWallet = type == 'CASH_IN' ? creditToWallet : debitFromWallet
      const person_object = await personRepository.findOneBy({ id: ownerWallet.personId });
      const batch_object = await batchRepository.findOneBy({ id: transaction.batchReferenceId });

      // fetch merchant details
      merchantDetails = await this.dataSource.manager
      .getRepository(Merchant)
      .findOne({
        where: {
          personId: ownerWallet.personId,
        },
        select: {
          id: true,
          cashInWebhookURL: true,
          cashOutWebhookURL: true,
          personId: true,
        },
      });

      await transactionDetailsRepo.update(
        { id: transaction.id },
        { status: 1, dateTimeStatusUpdated: transactionDate }
      );

      this.logger.debug(
        { transactionId: transactionId },
        'Committing transaction',
        'Queue Service - DragonPay'
      );

      await runner.commitTransaction();

      // send webhook if merchant details is present
      if (merchantDetails) {
        this.logger.debug(
          { transactionId: transactionId, ...merchantDetails },
          'Sending Merchant Callback',
          'Queue Service - DragonPay'
        );

        // inform recipient of the transaction via webhook URL, after committing the transaction
        const to = "WEBHOOK_" + transactionId;
        const jobId = `${to}`;
        // fetch amount from dragonpay callback if present, if not then use full transaction amount
        let transactionAmount = params?.['amount'] ?? (Number(transaction.transactionAmount) / 100);
        await this.notificationQueue.add(
          SEND_WEBHOOK_NOTIFICATION_TO_QUEUE,
          {
            webhookUrl: type == 'CASH_IN' ? merchantDetails?.cashInWebhookURL : merchantDetails?.cashOutWebhookURL,
            merchantId: merchantDetails?.id,
            type: type == 'CASH_IN' ? "cashin" : "cashout",
            payload: {
              transactionReferenceNumber: transactionId,
              aggregatorReferenceNumber: params?.refno ?? params?.refNo,
              qrReferenceLabel: "",
              status: 1,
              errorCode: "",
              amount: parseFloat(transactionAmount),
            },
          },
          {
            jobId: jobId,
            priority: 1,
            removeOnComplete: true,
          }
        );
      } else {
        this.logger.debug(
          { transactionId: transactionId },
          'No merchant callback details found',
          'Queue Service - DragonPay'
        );
      }

      const newRecipientBalance = await getCurrentBalance(this.dataSource.manager, ownerWallet.id);
      const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
      const transfer_date = await dateFormat(transactionDate);
      const cr_amount = await numberFormat(creditAmount / 100);

      if (person_object) {
        // inform recipient of the transaction update
        let notification_id;
        const notificationInsert = await this.dataSource.query(
          `INSERT INTO Notifications 
          (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
          OUTPUT INSERTED."ID"
          VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
          [
            batch_object?.applicationId || 1,
            person_object.personCode.toLowerCase(),
            'message',
            'Fund Transfer Notification',
            `You have ${type == 'CASH_IN' ? 'received' : 'sent'} PHP ${cr_amount} ${type == 'CASH_IN' ? 'from' : 'to'} DragonPay on ${transfer_date} with Ref. No.: ${transactionId}. Your new balance is PHP ${new_recipient_balance_amount}.`,
            null,
            JSON.stringify({
              transactionReferenceNumber: transaction.transactionReferenceNumber,
              aggregatorReferenceNumber: transaction.aggregatorReferenceNumber
            }),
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

      // update traxionright state
      await this.traxionrightService.updateTransactionState({
        transactionId: transaction.transactionReferenceNumber,
        state: "SUCCESSFUL",
      });

    } catch (error) {
      this.logger.debug(
        { transactionId: transactionId, ...error },
        'Error when updating DragonPay transaction with ID: ' + transactionId + '. ' + error.message,
        'Queue Service - DragonPay'
      );
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      throw new RpcException({
        data: { transactionId: transactionId, ...error },
        statusCode: HttpStatusCode.BadRequest,
        code: 4090,
        message: 'Error when updating DragonPay transaction with ID: ' + transactionId + '. ' + error.message
      });
    } finally {
      await runner.release();
    }
  }

  async creditToWalletWithLedgerEntry(
    manager: EntityManager,
    transactionDetailsId: number,
    creditToWallet: Wallet,
    creditAmount: number
  ) {
    try {
      let currentBalance = Number(creditToWallet.currentBalance);
      const credit_amount = Math.round(creditAmount);
      this.logger.debug(
        { currentBalance, credit_amount },
        'Crediting credit amount to wallet (creditToWallet): ' + creditToWallet.accountNumber,
        'TraxionPay Service'
      );
      // use atomic updates
      const updateResult = await manager
        .createQueryBuilder()
        .update(Wallet)
        .set({ currentBalance: () => `"currentBalance" + :amount` })
        .where("id = :id", { id: creditToWallet.id, amount: Math.round(credit_amount) })
        .returning(['currentBalance'])
        .execute();

      // create a running balance entry
      await this.dataSource.getRepository(RunningBalance).insert({
        transactionId: transactionDetailsId,
        walletId: creditToWallet.id,
        amount: Math.round(credit_amount),
        ending: updateResult.raw[0].CurrentBalance,
      });

      // create a ledger entry
      await this.dataSource.query(
        `INSERT INTO Ledger 
          (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
          VALUES (@0, @1, @2, @3, @4)`,
        [transactionDetailsId, creditToWallet.id, Math.round(credit_amount), 'cr', new Date()]
      );
      /*
      await manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: creditToWallet.id,
        amount: Math.round(credit_amount),
        creditDebit: 'cr',
        dateTimeCreated: new Date()
      });
      */
    } catch (error) {
      this.logger.error(
        { transactionDetailsId, creditToWallet, creditAmount, error },
        'Error crediting to wallet with ledger entry.',
        'Queue Service - InstaPay Webhook'
      );
      throw new RpcException({
        data: { transactionDetailsId, creditToWallet, creditAmount, error },
        statusCode: HttpStatusCode.UnprocessableEntity,
        code: 422422,
        message: 'Error crediting to wallet with ledger entry. ' + error.message
      });
    }
  }

  async updateTransactionStatus(transactionId, params) {
    // simply update the transaction as failed
    this.logger.debug(
      { transactionId: transactionId, ...params },
      'Failed/pending transaction received',
      'Queue Service - DragonPay'
    );

    await this.dataSource.getRepository(TransactionDetails).update(
      { aggregatorReferenceNumber: params?.refno ?? params?.refNo },
      { status: params.status === 'F' ? -1 : 0 }
    );

    if (params.status === 'F') {
      // update traxionright state
      await this.traxionrightService.updateTransactionState({
        transactionId,
        state: "REVERSED",
      });
    }
  }
}