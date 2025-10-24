import { HttpService } from "@nestjs/axios";
import { Inject, Injectable } from "@nestjs/common";
import { readFileSync } from "fs";
import { parseKey, parsePrivateKey } from 'sshpk';
import { Logger } from "nestjs-pino";
import { resolve } from "path";
import { ClientProxy, RpcException } from "@nestjs/microservices";
import { HttpStatusCode } from "axios";
import { InjectDataSource } from "@nestjs/typeorm";
import { Brackets, DataSource, LessThanOrEqual } from "typeorm";
import { ServiceQueueTasks } from "src/database/entities/service.queue.tasks.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { Wallet } from "src/database/entities/wallet.entity";
import { Aggregator } from "src/database/entities/aggregator.entity";
import * as moment from 'moment';
import { v4 as uuid } from 'uuid';
import { sign, verify } from "crypto";
import { firstValueFrom } from "rxjs";
import { UserConfig } from "src/database/entities/user.config.entity";
import { dateFormat, getCurrentBalance, numberFormat } from "src/utils/helper.functions";
import { Person } from "src/database/entities/person.entity";
import { TransactionHeader } from "src/database/entities/transaction.header.entity";
import { Merchant } from "src/database/entities/merchant.entity";
import { RunningBalance } from "src/database/entities/running.balance.entity";
import { Notifications } from "src/database/entities/notifications.entity";
import * as microtime from "microtime";
import { NOTIFICATION_QUEUE, SEND_PRIVATE_NOTIFICATION_TO_QUEUE } from "src/constants";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { TraxionrightService } from "./traxionright.service";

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
    @Inject('INTERNAL_SERVICE')
    private readonly client: ClientProxy,
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly notificationQueue: Queue,
    private readonly httpService: HttpService,
    private readonly logger: Logger,
    private readonly traxionrightService: TraxionrightService,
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
        new Uint8Array(Buffer.from(data)),
        publicKey,
        new Uint8Array(Buffer.from(signature, 'base64')),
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
      signature = sign('SHA256', new Uint8Array(Buffer.from(data)), privateKey);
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
      let personRepository = runner.manager.getRepository(Person);
      let batchRepository = runner.manager.getRepository(TransactionHeader);

      const transaction = await transactionDetailsRepo.findOneBy({ transactionReferenceNumber: transactionId });
      // sanity check, only update pendings
      if (transaction.status !== 0) {
        /* update the service queue task here as successful since the transaction is already updated */
        await runner.manager.getRepository(ServiceQueueTasks)
          .update({ transactionId: transactionId }, { status: 1 });

        await runner.rollbackTransaction();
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

      let transactionDate = new Date();
      creditToWallet = await walletRepository.findOneByOrFail({ id: transaction.creditToWalletId });

      if (creditToWallet) {
        let credit_amount = (Number(transaction.transactionAmount) - Number(transaction.transactionFee))
        creditAmount += credit_amount;

        const updateResult = await runner.manager.createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" + :amount` })
          .where("id = :id", { id: creditToWallet.id, amount: Math.round(creditAmount) })
          .returning(['currentBalance'])
          .execute();

        // create a running balance entry
        await this.dataSource.getRepository(RunningBalance).insert({
          transactionId: transaction.id,
          walletId: creditToWallet.id,
          amount: Math.round(creditAmount),
          ending: updateResult.raw[0].CurrentBalance,
        });

        // crate a ledger entry
        await ledgerRepository.insert({
          transactionId: transaction.id,
          walletId: creditToWallet.id,
          amount: credit_amount,
          creditDebit: 'cr',
          dateTimeCreated: transactionDate
        });
      }

      await runner.manager.getRepository(ServiceQueueTasks)
        .update({ transactionId: transactionId }, { status: 1 });

      await transactionDetailsRepo.update(
        { transactionReferenceNumber: transactionId },
        { status: 1, dateTimeStatusUpdated: transactionDate }
      );

      this.logger.debug(
        { transactionId: transactionId },
        'Committing transaction',
        'Queue Service - GCash'
      );

      await runner.commitTransaction();

      const newRecipientBalance = await getCurrentBalance(this.dataSource.manager, creditToWallet.id);
      const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
      const transfer_date = await dateFormat(transactionDate);
      const cr_amount = await numberFormat(creditAmount / 100);

      const person_object = await personRepository.findOneBy({ id: creditToWallet.personId });
      const batch_object = await batchRepository.findOneBy({ id: transaction.batchReferenceId });
      const merchantDetails = await this.dataSource.manager.getRepository(Merchant).findOneBy({ personId: creditToWallet.personId });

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
            `You have received PHP ${cr_amount} from GCash on ${transfer_date} with Ref. No.: ${transactionId}. Your new balance is PHP ${new_recipient_balance_amount}.`,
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
      if (merchantDetails) {
        // inform recipient of the transaction via webhook URL
        this.client.emit(
          { cmd: 'notify-webhook-recipient' },
          {
            webhookUrl: merchantDetails?.cashInWebhookURL,
            merchantId: merchantDetails?.id,
            type: 'cashin',
            payload: {
              transactionReferenceNumber: transaction.transactionReferenceNumber,
              aggregatorReferenceNumber: transaction.aggregatorReferenceNumber,
              qrReferenceLabel: '',
              status: 1,
              errorCode: '',
              amount: cr_amount
            }
          }
        );
      }

      // update traxionright state
      await this.traxionrightService.updateTransactionState({
        transactionId,
        state: "SUCCESSFUL",
      });
    } catch (error) {
      this.logger.debug(
        { transactionId: transactionId, ...error },
        'Error when updating GCash transaction with ID: ' + transactionId + '. ' + error.message,
        'GCash Service'
      );
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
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
      { status: -2, dateTimeStatusUpdated: new Date() }
    );

    // update traxionright state
    await this.traxionrightService.updateTransactionState({
      transactionId,
      state: "REVERSED",
    });
  }

  async informRecipient(webhookUrl: string, payload: any) {
    // if available
    if (webhookUrl) {
      try {
        this.logger.debug(
          { payload },
          `3rd Party webhook call to ${webhookUrl}`,
          'Queue Service - GCash Webhook'
        );
        const thirdPartyResponse = await firstValueFrom(
          this.httpService.post(webhookUrl, JSON.stringify(payload), {
            timeout: 30000,
            headers: { 'content-type': 'application/json' },
          }),
        );
        this.logger.debug(
          { thirdPartyResponse },
          '3rd Party success webhook call.',
          'Queue Service - GCash Webhook'
        );

      } catch (error) {
        this.logger.error(
          { payload },
          '3rd Party webhook call issue: ' + error.message,
          'Queue Service - GCash Webhook'
        );
      }
    } else {
      this.logger.debug(
        { payload },
        'User does not have a cash in call back URL.',
        'Queue Service - GCash Webhook'
      );
    }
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

  async processSuccessCallback(params) {
    this.logger.debug(
      { params },
      'Processing GCash success callback.',
      'Queue Service - GCash'
    );
    return await this.successfulTransaction(params.txnid);
  }

  async processErrorCallback(params) {
    this.logger.debug(
      { params },
      'Processing GCash error callback.',
      'Queue Service - GCash'
    );
    return await this.failedTransaction(params.txnid);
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
        await this.dataSource.query(
          `INSERT INTO ServiceQueueTasks (TransactionID, Payload, Status, DateTimeCreated) 
          VALUES (@0, @1, @2, @3)`,
          [transactionReferenceNumber, JSON.stringify(responseData), 1, new Date()]
        );
        /*
        await this.dataSource.getRepository(ServiceQueueTasks)
          .insert({
            transactionId: transactionReferenceNumber,
            payload: JSON.stringify(responseData),
            status: 1,
            dateTimeCreated: new Date()
          });
        */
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