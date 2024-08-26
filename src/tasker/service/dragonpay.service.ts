import { HttpService } from "@nestjs/axios";
import { Injectable } from "@nestjs/common";
import { readFileSync } from "fs";
import { parseKey, parsePrivateKey } from 'sshpk';
import { Logger } from "nestjs-pino";
import { resolve } from "path";
import { verify } from "crypto";
import { RpcException } from "@nestjs/microservices";
import { HttpStatusCode } from "axios";
import { InjectDataSource } from "@nestjs/typeorm";
import { Brackets, DataSource } from "typeorm";
import { ServiceQueueTasks } from "src/database/entities/service.queue.tasks.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { TransactionFeeBreakdown } from "src/database/entities/transaction.fee.breakdown.entity";
import { User } from "src/database/entities/user.entity";
import { Wallet } from "src/database/entities/wallet.entity";

@Injectable()
export class DragonPayService {
  private DRAGONPAY_ID;
  private DRAGONPAY_SECRET;
  private DRAGONPAY_URL;
  private DRAGONPAY_REST_URL;
  private AUTH_TOKEN;
  private AUTH_HEADER;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
    private readonly logger: Logger,
  ) {
    this.DRAGONPAY_ID = process.env.DRAGONPAY_CASHIN_ID;
    this.DRAGONPAY_SECRET = process.env.DRAGONPAY_CASHIN_SECRET;
    this.DRAGONPAY_URL = process.env.DRAGONPAY_CASHIN_URL;
    this.DRAGONPAY_REST_URL = process.env.DRAGONPAY_CASHIN_REST_URL;

    let rawToken = this.DRAGONPAY_ID + ':' + this.DRAGONPAY_SECRET;
    this.AUTH_TOKEN = Buffer.from(rawToken).toString('base64');
    this.AUTH_HEADER = {
      Authorization: `Basic ${this.AUTH_TOKEN}`,
      'Content-Type': 'application/json',
    };
  }

  async processCashInNotification(params) {
    // check if failed or successful
    let transactionId = params.txnid;
    if (params.status === 'S') {
      return await this.successfulTransaction(
        transactionId,
        params
      );
    } else {
      return await this.updateTransactionStatus(
        transactionId,
        params
      );
    }
  }

  async processCashOutNotification(params) {
    // check if failed or successful
    let transactionId = params.merchantTxnId;
    if (params.status === 'S') {
      return await this.successfulTransaction(
        transactionId,
        params
      );
    } else {
      return await this.updateTransactionStatus(
        transactionId,
        params
      );
    }
  }

  async successfulTransaction(transactionId: string, params) {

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

      const transaction = await transactionDetailsRepo.findOneBy({ transactionReferenceNumber: transactionId, aggregatorReferenceNumber: params.refno });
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
          dateTimeCreated: new Date()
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
          dateTimeCreated: new Date()
        });
        // also debit the transaction fee
        if (transaction.transactionFee) {
          await ledgerRepository.insert({
            transactionId: transaction.id,
            walletId: transaction.debitFromWalletId,
            amount: Number(transaction.transactionFee),
            creditDebit: 'dr',
            dateTimeCreated: new Date()
          });
        }
        debitAmount += Number(transaction.transactionAmount);
      }
      // create ledger entries from breakdown of fees
      let fees = await feesBreakdownRepository.findBy({
        transactionId: transaction.id
      });
      if (fees) {
        for (let fee of fees) {
          let account = await runner.manager.getRepository(User)
            .createQueryBuilder('u')
            .innerJoin('u.person', 'p')
            .leftJoin('p.personContacts', 'pc')
            .leftJoin('p.wallets', 'w')
            .where('w.walletCode = :walletCode', { walletCode: fee.account })
            .orWhere('w.accountNumber = :accountNumber', { accountNumber: fee.account })
            .orWhere(
              new Brackets((qb) => {
                qb.where('pc.value = :value', { value: fee.account })
                  .andWhere('pc.isActive = :isActive', { isActive: true })
                  .andWhere('pc.isPrimary = :isPrimary', { isPrimary: true })
              })
            )
            .select([
              'w.id as walletId'
            ])
            .getRawOne();

          if (account) {
            let feeWallet = await walletRepository.findOneBy({ id: account.walletId });
            let currentBalance = Number(feeWallet.currentBalance);
            await ledgerRepository.insert({
              transactionId: transaction.id,
              walletId: account.walletId,
              amount: Number(fee.feeValue),
              creditDebit: 'cr',
              dateTimeCreated: new Date()
            });
            await walletRepository.update(
              { id: account.walletId },
              { currentBalance: (currentBalance + Number(fee.feeValue)) }
            );
          }
        }
      }

      if (transaction.creditToWalletId) {
        let currentBalance = Number(creditToWallet.currentBalance);
        await walletRepository.update(
          { id: transaction.creditToWalletId },
          { currentBalance: (currentBalance + creditAmount) }
        );
      }

      if (transaction.debitFromWalletId) {
        let currentBalance = Number(debitFromWallet.currentBalance);
        await walletRepository.update(
          { id: transaction.debitFromWalletId },
          { currentBalance: (currentBalance - debitAmount) }
        );
      }

      await runner.manager.getRepository(ServiceQueueTasks)
        .update({ transactionId: transactionId }, { status: 1 });

      await transactionDetailsRepo.update(
        { transactionReferenceNumber: transactionId },
        { status: 1, dateTimeStatusUpdated: new Date() }
      );

      this.logger.debug(
        { transactionId: transactionId },
        'Committing transaction',
        'Queue Service - DragonPay'
      );

      await runner.commitTransaction();
    } catch (error) {
      this.logger.debug(
        { transactionId: transactionId, ...error },
        'Error when updating DragonPay transaction with ID: ' + transactionId + '. ' + error.message,
        'Queue Service - DragonPay'
      );
      await runner.rollbackTransaction();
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