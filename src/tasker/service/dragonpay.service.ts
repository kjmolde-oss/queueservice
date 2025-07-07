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
import { dateFormat, getCurrentBalance, numberFormat } from "src/utils/helper.functions";
import { Person } from "src/database/entities/person.entity";
import { TransactionHeader } from "src/database/entities/transaction.header.entity";
import {TransactionFee } from "src/database/entities/transaction.fee.entity"
import * as crypto from 'crypto';
import { RunningBalance } from "src/database/entities/running.balance.entity";
import { Merchant } from "src/database/entities/merchant.entity";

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
    private readonly httpService: HttpService,
    private readonly logger: Logger,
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
    if (params.status === "S") {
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
    if (params.status === "S") {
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
    const { transactionId, refno, status, message, merchantSecret, digest } =
      params;

    // check digest
    let toHash = `${transactionId}:${refno}:${status}:${message}:${merchantSecret}`;
    let secureHash = crypto.createHash("sha1").update(toHash).digest("hex");

    if (secureHash !== digest) {
      throw new RpcException({
        data: { ...params, digest, secureHash },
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

    // TODO: check the digest if they match
    this.logger.debug(
      { transactionId: transactionId, ...params },
      'Successful transaction received',
      'Queue Service - DragonPay'
    );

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

      const transaction = await transactionDetailsRepo.findOneBy({ transactionReferenceNumber: transactionId, aggregatorReferenceNumber: params.refno });
      const transactionHeader =  await batchRepository.findOneBy({ id: transaction.batchReferenceId} );
      const fee = await transactionFeeRepository.findOneBy({ transactionCodeId: transactionHeader.transactionCodeId, institutionId: transaction.institutionId, applicationId: transactionHeader.applicationId});

      
      if (!transaction) {
        throw new RpcException({
          data: { transactionId: transactionId, ...transaction },
          statusCode: HttpStatusCode.BadRequest,
          code: 4090,
          message: 'DragonPay transacion with ID: ' + transactionId + ' not found. Aborting. '
        });
      }
      // sanity check 
      if (transaction.status === 1) {
        await runner.manager.getRepository(ServiceQueueTasks)
          .update({ transactionId: transactionId }, { status: 1 });
        throw new RpcException({
          data: { transactionId: transactionId, ...transaction },
          statusCode: HttpStatusCode.BadRequest,
          code: 4090,
          message: 'DragonPay transacion with ID: ' + transactionId + ' already updated. Aborting. '
        });
      }

      await transactionDetailsRepo.update({ id: transaction.id }, { status: 1 });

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
        if (fee.merchantId && fee.merchantShare){
        const merchant = await merchantRepository.findOne({
          where: { id: fee.merchantId },
          relations: {
            person: {
              wallets: true,
            },
          },
        });
        
        if(merchant?.person?.wallets){
        await this.creditToWalletWithLedgerEntry(
          runner.manager,
          transaction.id,
          merchant.person.wallets[0],
          fee.merchantShare,
        );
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
            'w.id as walletId'
          ]);

          let account = await qb.getRawOne();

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
            message: 'Consurrency conflict or Insufficient fund in wallet ID: ' + transaction.debitFromWalletId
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

      await runner.manager.getRepository(ServiceQueueTasks)
        .update({ transactionId: transactionId }, { status: 1 });

      await transactionDetailsRepo.update(
        { transactionReferenceNumber: transactionId },
        { status: 1, dateTimeStatusUpdated: transactionDate }
      );

      this.logger.debug(
        { transactionId: transactionId },
        'Committing transaction',
        'Queue Service - DragonPay'
      );

      await runner.commitTransaction();

      const newRecipientBalance = await getCurrentBalance(this.dataSource.manager, ownerWallet.id);
      const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
      const transfer_date = await dateFormat(transactionDate);
      const cr_amount = await numberFormat(creditAmount / 100);

      if (person_object) {
        // inform recipient of the transaction update
        this.client.emit({ cmd: 'private-app-notification' }, {
          personCode: person_object.personCode.toLowerCase(),
          applicationId: batch_object?.applicationId || 1,
          message: {
            type: 'message',
            title: 'Fund Transfer Notification',
            text: `You have ${type == 'CASH_IN' ? 'received' : 'sent'} PHP ${cr_amount} ${type == 'CASH_IN' ? 'from' : 'to'} DragonPay on ${transfer_date} with Ref. No.: ${transactionId}. Your new balance is PHP ${new_recipient_balance_amount}.`,
            data: {
              transactionReferenceNumber: transaction.transactionReferenceNumber,
              aggregatorReferenceNumber: transaction.aggregatorReferenceNumber
            }
          }
        }).subscribe({
          next: () => console.log('Message sent successfully for ' + transactionId),
          error: (err) => console.error('Failed to send message', err),
        });
      }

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
      creditAmount: number,
      totalTransactionFee: number = 0
    ) {
      let currentBalance = Number(creditToWallet.currentBalance);
      let totalCredit = Number(creditAmount);
      if (totalTransactionFee) {
        totalCredit += Number(totalTransactionFee);
        // create a ledger entry
        await manager.getRepository(Ledger).insert({
          transactionId: transactionDetailsId,
          walletId: creditToWallet.id,
          amount: Math.round(totalTransactionFee),
          creditDebit: "cr",
          dateTimeCreated: new Date(),
        });
      }
      this.logger.debug(
        { currentBalance, creditAmount },
        "Crediting to wallet: " + creditToWallet.accountNumber,
        "Dragon Pay Service"
      );
      await manager.createQueryBuilder()
        .update(Wallet)
        .set({
          currentBalance: () => `"currentBalance" + :amount`
        })
        .where("id = :id", { id: creditToWallet.id, amount: Math.round(totalCredit) })
        .execute();
      /*
      await manager
        .getRepository(Wallet)
        .increment(
          { id: creditToWallet.id },
          "currentBalance",
          Math.round(totalCredit)
        );
      */
      // create a ledger entry
      await manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: creditToWallet.id,
        amount: Math.round(creditAmount),
        creditDebit: "cr",
        dateTimeCreated: new Date(),
      });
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
        await manager.getRepository(Ledger).insert({
          transactionId: transactionDetailsId,
          walletId: debitFromWallet.id,
          amount: Math.round(totalTransactionFee),
          creditDebit: "dr",
          dateTimeCreated: new Date(),
        });
      }
      if (currentBalance < total_debit) {
        this.logger.debug(
          { debitFromWallet },
          "Account to be debited does not have enough balance to proceed with the transaction.",
          "DragonPay Service"
        );
      }
      this.logger.debug(
        { currentBalance, total_debit },
        "Debiting from wallet: " + debitFromWallet.accountNumber,
        "DragonPay Service"
      );
      // use atomic updates
      const result = await manager.createQueryBuilder()
        .update(Wallet)
        .set({
          currentBalance: () => `"currentBalance" - :amount`
        })
        .where("id = :id", { id: debitFromWallet.id, amount: Math.round(total_debit) })
        .andWhere('currentBalance >= :debit_amount', { debit_amount: Math.round(total_debit) })
        .execute();
  
      if (result.affected === 0) {
        throw new RpcException({
          data: { transactionId: transactionDetailsId },
          statusCode: HttpStatusCode.NotModified,
          code: 409090,
          message: 'Consurrency conflict or Insufficient fund in wallet ID: ' + debitFromWallet.id
        });
      }
      /*
      await manager
        .getRepository(Wallet)
        .decrement(
          { id: debitFromWallet.id },
          "currentBalance",
          Math.round(total_debit)
        );
      */
      // create a ledger entry
      await manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: debitFromWallet.id,
        amount: Math.round(debitAmount),
        creditDebit: "dr",
        dateTimeCreated: new Date(),
      });
    }
  async updateTransactionStatus(transactionId, params) {
    // simply update the transaction as failed
    this.logger.debug(
      { transactionId: transactionId, ...params },
      'Failed/pending transaction received',
      'Queue Service - DragonPay'
    );
    await this.dataSource.getRepository(ServiceQueueTasks).update(
      { transactionId: transactionId },
      { status: 1 }
    );
    await this.dataSource.getRepository(TransactionDetails).update(
      { transactionReferenceNumber: transactionId },
      { status: params.status === 'F' ? -1 : 0 }
    );
  }

}