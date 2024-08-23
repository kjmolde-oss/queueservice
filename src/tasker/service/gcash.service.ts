import { HttpService } from "@nestjs/axios";
import { Injectable } from "@nestjs/common";
import { readFileSync } from "fs";
import { parseKey, parsePrivateKey } from 'sshpk';
import { Logger } from "nestjs-pino";
import { resolve } from "path";
import { RpcException } from "@nestjs/microservices";
import { HttpStatusCode } from "axios";
import { InjectDataSource } from "@nestjs/typeorm";
import { Brackets, DataSource, LessThanOrEqual } from "typeorm";
import { ServiceQueueTasks } from "src/database/entities/service.queue.tasks.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { TransactionFeeBreakdown } from "src/database/entities/transaction.fee.breakdown.entity";
import { User } from "src/database/entities/user.entity";
import { Wallet } from "src/database/entities/wallet.entity";
import { Aggregator } from "src/database/entities/aggregator.entity";
import * as moment from 'moment';
import { v4 as uuid } from 'uuid';
import { sign, verify } from "crypto";
import { firstValueFrom } from "rxjs";
import { UserConfig } from "src/database/entities/user.config.entity";

@Injectable()
export class GCashService {
  private CLIENT_ID;
  private CLIENT_SECRET;
  private BASE_URL;
  private MERCHANT_ID;
  private MERCHANT_NAME;
  private MERCHANT_TERMINAL_ID;
  private SUB_MERCHANT_ID;
  private PRODUCT_CODE;
  private GCASH_KEY;
  private PARTNER_KEY;
  private CALLBACK_URL;
  private ERROR_URL;
  private NOTIFICATION_URL;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
    private readonly logger: Logger,
  ) {
    this.CLIENT_ID = process.env.GC_CLIENT_ID;
    this.CLIENT_SECRET = process.env.GC_CLIENT_SECRET;
    this.BASE_URL = process.env.GC_BASE_URL;
    this.MERCHANT_ID = process.env.GC_MERCHANT_ID;
    this.MERCHANT_NAME = process.env.GC_MERCHANT_NAME;
    this.SUB_MERCHANT_ID = process.env.GC_SUB_MERCHANT_ID;
    this.MERCHANT_TERMINAL_ID = process.env.GC_MERCHANT_TERMINAL_ID;
    this.PRODUCT_CODE = process.env.GC_PRODUCT_CODE;
    this.PARTNER_KEY = process.env.GC_TRAXION_PRIVATE_KEY;
    this.GCASH_KEY = process.env.GC_GCASH_PUBLIC_KEY;
    this.CALLBACK_URL = process.env.API_URL + 'transactions/success-callback/gcash';
    this.ERROR_URL = process.env.API_URL + 'transactions/error-callback/gcash';
    this.NOTIFICATION_URL = process.env.API_URL + 'transactions/notification-receiver/gcash';
  }

  verify(signature, payload) {
    let isValid = false;
    this.logger.debug(
      { payload: payload, signature: signature },
      'Signature verification.',
      'Queue Service - GCash Verification'
    );
    try {
      const keyData = readFileSync(
        resolve(this.GCASH_KEY),
      ).toString();
      const publicKeyRaw = parseKey(keyData, 'auto');
      const publicKey = publicKeyRaw.toBuffer('pkcs8');
      let data = JSON.stringify(payload);
      isValid = verify(
        'SHA256',
        Buffer.from(data),
        publicKey,
        Buffer.from(signature, 'base64'),
      );
      this.logger.debug(
        { valid: isValid },
        'Signature verification result.',
        'Queue Service - GCash Verification'
      );
    } catch (error) {
      this.logger.error(
        { error: error },
        'Signature verification error.',
        'Queue Service - GCash Verification'
      );
    }
    return isValid;
  }

  sign(payload) {
    let data = JSON.stringify(payload);
    let signature = null; 
    try {
      const keyData = readFileSync(
        resolve(this.PARTNER_KEY),
      ).toString();
      this.logger.debug(
        { key: keyData },
        'Key Data String',
        'GCash Service - Signature'
      );
      const privateKeyRaw = parsePrivateKey(keyData, 'ssh-private');
      const privateKey = privateKeyRaw.toBuffer('pkcs8');
      signature = sign('SHA256', Buffer.from(data), privateKey);
    } catch (error) {
      this.logger.error(error, error.toString, 'GCash Service - Signature');
    }
    return signature.toString('base64');
  }

  async processNotification(params) {
    // check if failed or successful
    let transactionId = params.request.body.merchantTransId;
    let requestBody = params.request.body;
    if (requestBody?.acquirementStatus === 'SUCCESS') {
      return await this.successfulTransaction(
        transactionId
      );
    } else {
      // requestBody?.acquirementStatus === 'CLOSED'
      return await this.failedTransaction(
        transactionId
      );
    }
  }

  async successfulTransaction(transactionId: string) {
    this.logger.debug(
      { transactionId: transactionId },
      'Successful transaction received',
      'Queue Service - GCash'
    );

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    this.logger.debug(
      { transactionId: transactionId },
      'Start update of successful transaction',
      'Queue Service - GCash'
    );
    try {

      // update transaction as successful
      let transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);
      let ledgerRepository = runner.manager.getRepository(Ledger);
      let walletRepository = runner.manager.getRepository(Wallet);
      let feesBreakdownRepository = runner.manager.getRepository(TransactionFeeBreakdown);

      const transaction = await transactionDetailsRepo.findOneBy({ transactionReferenceNumber: transactionId });
      // sanity check 
      if (transaction.status === 1) {
        throw new RpcException({
          data: { transactionId: transactionId, ...transaction },
          statusCode: HttpStatusCode.BadRequest,
          code: 4090,
          message: 'GCash transaction with Reference Number: ' + transactionId + ' already updated. Aborting. '
        });
      }

      let creditToWallet: Wallet, debitFromWallet: Wallet;
      let creditAmount: number = 0, debitAmount: number = 0;

      this.logger.debug(
        { transactionId: transactionId, ...transaction },
        'Committing transaction - transaction found - ',
        'Queue Service - GCash'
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

      /*
      if (transaction.debitFromWalletId) {
        debitFromWallet = await walletRepository.findOneByOrFail({ id: transaction.debitFromWalletId });
        await ledgerRepository.insert({
          transactionId: transaction.id,
          walletId: transaction.debitFromWalletId,
          amount: (transaction.transactionAmount - transaction.transactionFee),
          creditDebit: 'dr',
          dateTimeCreated: new Date()
        });
        // also debit the transaction fee
        if (transaction.transactionFee) {
          await ledgerRepository.insert({
            transactionId: transaction.id,
            walletId: transaction.debitFromWalletId,
            amount: transaction.transactionFee,
            creditDebit: 'dr',
            dateTimeCreated: new Date()
          });
        }
        debitAmount += transaction.transactionAmount;
      }
      // create ledger entries from breakdown of fees
      let fees = await feesBreakdownRepository.findOneBy({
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
            let currentBalance = feeWallet.currentBalance;
            await ledgerRepository.insert({
              transactionId: transaction.id,
              walletId: account.walletId,
              amount: fee.feeValue,
              creditDebit: 'cr',
              dateTimeCreated: new Date()
            });
            await walletRepository.update(
              { id: account.walletId },
              { currentBalance: (currentBalance + fee.feeValue) }
            );
          }
        }
      }
      */
      // update wallets with current balances
      if (transaction.creditToWalletId) {
        let currentBalance = Number(creditToWallet.currentBalance);
        await walletRepository.update(
          { id: transaction.creditToWalletId },
          { currentBalance: (currentBalance + creditAmount) }
        );
      }
      // this update to debit from wallet doesn't happen on gcash transactions
      /*
      if (transaction.debitFromWalletId) {
        let currentBalance = debitFromWallet.currentBalance;
        await walletRepository.update(
          { id: transaction.debitFromWalletId },
          { currentBalance: (currentBalance - debitAmount) }
        );
      }
      */

      await runner.manager.getRepository(ServiceQueueTasks)
        .update({ transactionId: transactionId }, { status: 1 });

      await transactionDetailsRepo.update(
        { transactionReferenceNumber: transactionId },
        { status: 1, dateTimeStatusUpdated: new Date() }
      );

      this.logger.debug(
        { transactionId: transactionId },
        'Committing transaction',
        'Queue Service - GCash'
      );

      await runner.commitTransaction();
    } catch (error) {
      this.logger.debug(
        { transactionId: transactionId, ...error },
        'Error when updating GCash transaction with ID: ' + transactionId + '. ' + error.message,
        'GCash Service'
      );
      await runner.rollbackTransaction();
      throw new RpcException({
        data: { transactionId: transactionId, ...error },
        statusCode: HttpStatusCode.BadRequest,
        code: 4090,
        message: 'Error when updating GCash transaction with ID: ' + transactionId + '. ' + error.message
      });
    } finally {
      await runner.release();
    }

  }

  async failedTransaction(transactionId: string) {
    this.logger.debug(
      { transactionId: transactionId },
      'Failed transaction received',
      'Queue Service - GCash'
    );
    await this.dataSource.getRepository(ServiceQueueTasks).update(
      { transactionId: transactionId },
      { status: 1 }
    );
    await this.dataSource.getRepository(TransactionDetails).update(
      { transactionReferenceNumber: transactionId },
      { status: -1 }
    );
  }

  async queryPendingTransactions(params) {
    /**
     * Get transaction IDs that are >= 5 minutes of DateTimeCreated from NOW(), status 0, Aggregator Code = GXI
     * from TransactionDetails, and then call Query Transaction API for each one, delay each by 100 milliseconds.
     * While looping, make another sanity check for each ID as the transaction may have been updated by the Notifications API.
     **/
    const aggregatorRepository = this.dataSource.getRepository(Aggregator);
    const transactionDetailsRepository = this.dataSource.getRepository(TransactionDetails);
    const aggregator = await aggregatorRepository.findOneByOrFail({ code: params.aggregatorCode ?? 'GXI' });
    if (!aggregator) {
      this.logger.error(
        { params },
        'Updating GCash pending transactions error encountered: Aggregator ID not found.',
        'Queue Service - GCash'
      );
    }
    const fiveMinutesAgo = moment().subtract(5, 'minutes').toDate();
    let pendingTransactions = await transactionDetailsRepository.find({
      where: {
        aggregatorId: aggregator.id,
        dateTimeCreated: LessThanOrEqual(fiveMinutesAgo),
        status: 0
      }
    });

    if (pendingTransactions && pendingTransactions.length > 0) {
      pendingTransactions.forEach(element => {
        this.updatePendingTransaction(element.id, element.transactionReferenceNumber);
      });
    } else {
      this.logger.debug(
        { datetime: new Date(), ...params },
        'No pending GCash transactions found.',
        'Queue Service - GCash'
      );
    }
  }

  async sendNotificationToTransactionCreator(transactionId: number, status: string) {
    this.logger.debug(
      { transactionId: transactionId },
      'Sending transaction notification to transaction creator',
      'Queue Service - GCash'
    );
    const creator = await this.dataSource.getRepository(TransactionDetails)
      .createQueryBuilder('td')
      .innerJoin('td.batchReference', 'th')
      .select([
        'th.createdByUserId as userId',
        'td.aggregatorReferenceNumber',
        'td.integratorReferenceNumber',
        'td.transactionReferenceNumber',
        'td.transactionAmount',
        'td.transactionFee'
      ])
      .where({
        id: transactionId
      })
      .getRawOne();

    if (creator && creator.userId) {
      /* get notif url if present */
      const userConfig = await this.dataSource.getRepository(UserConfig)
        .findOneBy({
          userId: creator.userId,
          key: 'CASH_IN_CALLBACK_URL'
        });

      if (userConfig && userConfig.value) {
        const url = userConfig.value;
        let payload = {
          merchantTransactionNumber: creator.integratorReferenceNumber,
          aggregatorReferenceNumber: creator.aggregatorReferenceNumber,
          status,
          amount: (creator.transactionAmount - creator.transactionFee) / 100
        };
        const response = await firstValueFrom(
          this.httpService.post(url, JSON.stringify(payload), {
            headers: { 'content-type': 'application/json' },
            timeout: 30000
          }),
        );
        /* TODO: client is required to return a response immediately, do an incremental back-off when no response is received after 30 seconds */
        this.logger.debug(
          { transactionId: transactionId, ...response },
          'Merchant notification webhok response sent.',
          'Queue Service - GCash'
        );
      }
    }
  }

  async updatePendingTransaction(transactionId: number, transactionReferenceNumber: string) {
    let url = this.BASE_URL + '/order/query.htm';
    let messageId = uuid();
    let data = {
      head: {
        version: '2.0',
        function: 'gcash.acquiring.order.query',
        clientId: this.CLIENT_ID,
        clientSecret: this.CLIENT_SECRET,
        reqTime: moment().format('YYYY-MM-DDTHH:mm:ss+08:00'),
        reqMsgId: messageId,
      },
      body: {
        merchantTransId: transactionReferenceNumber,
        merchantId: this.MERCHANT_ID,
      },
    };

    let responseData = null;
    const signature = (process.env.NODE_ENV == 'development' ? '' : this.sign(data));
    let postData = {
      request: data,
      signature: signature
    };

    try {
      if (process.env.NODE_ENV == 'development') {
        responseData = {
          response: {
            head: {
              function: "gcash.acquiring.order.create",
              clientId: "20181031163123ABCDEFGH",
              version: "2.0",
              respTime: "2022-07-25T11:22:40+08:00",
              reqMsgId: "2fb26bf8-f2f9-4c91-a5ef-9a112f0788a7"
            }, 
            body: {
              statusDetail: {
                acquirementStatus: "SUCCESS",
                frozen: "false"
              },
              transactionId: "402571880"
            }
          },
          signature: "generated message digest"
        };
      } else {
        const response = await firstValueFrom(
          this.httpService.post(url, postData),
        );
        responseData = response.data;
      }
      this.logger.debug(
        { ...responseData },
        'Response from GCash Order Query API.',
        'Queue Service - GCash (pending txns)'
      );

      let verify = process.env.NODE_ENV == 'development' ?
      true : this.verify(responseData.signature, responseData.response);

      if (verify) {
        await this.dataSource.getRepository(ServiceQueueTasks)
          .insert({
            transactionId: transactionReferenceNumber,
            payload: JSON.stringify(responseData),
            status: 1,
            dateTimeCreated: new Date()
          });
        let responseBody = responseData.response.body;
        if (responseBody?.statusDetail?.acquirementStatus === 'SUCCESS') {
          await this.successfulTransaction(
            transactionReferenceNumber
          );
        } else if (
          responseBody?.statusDetail?.acquirementStatus === 'CLOSED' ||
          responseBody?.statusDetail?.acquirementStatus === 'CANCELLED'
        ) {
          await this.failedTransaction(
            transactionReferenceNumber
          );
        } 

        /* TODO: send a callback message to the creator of the transaction via CASH IN CALLBACK URL */
        this.sendNotificationToTransactionCreator(transactionId, responseBody?.statusDetail?.acquirementStatus);
        /* TODO: PayMe integration *callbacks* */

      }
    } catch (error) {
      this.logger.error(
        { transactionId: transactionReferenceNumber, ...error },
        'Error posting to GCash Order Query API. Error: ' + error.message,
        'Queue Service - GCash (pending txns)'
      );
    }

  }

}