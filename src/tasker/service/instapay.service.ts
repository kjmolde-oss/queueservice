import { HttpService } from "@nestjs/axios";
import { Inject, Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { Logger } from "nestjs-pino";
import { Brackets, DataSource, EntityManager, IsNull, LessThanOrEqual } from "typeorm";
import { firstValueFrom } from "rxjs";
import { v4 as uuid } from 'uuid';
import { Institution } from "src/database/entities/institution.entity";
import { QrphReferenceLabel } from "src/database/entities/qrph.reference.label.entity";
import { InstaPayTransactionLogs } from "src/database/entities/instapay.transaction.logs.entity";
import { User } from "src/database/entities/user.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { Wallet } from "src/database/entities/wallet.entity";
import { Application } from "src/database/entities/application.entity";
import * as microtime from "microtime";
import { TransactionHeader } from "src/database/entities/transaction.header.entity";
import { ClientProxy, RpcException } from "@nestjs/microservices";
import { dateFormat, getCurrentBalance, getTransactionFee, numberFormat } from "src/utils/helper.functions";
import { QRPHMode3FundTransfers } from "src/database/entities/qrph.mode3.fund.transfers.entity";
import { Merchant } from "src/database/entities/merchant.entity";
import Redis from 'ioredis';
import { CREDIT_TO_WALLET, NOTIFICATION_QUEUE, RABBIT_SERVICE, REDIS_CLIENT, SEND_PRIVATE_NOTIFICATION_TO_QUEUE, SEND_WEBHOOK_NOTIFICATION_TO_QUEUE, WALLET_QUEUE } from "src/constants";
import { HttpStatusCode } from "axios";
import { RunningBalance } from "src/database/entities/running.balance.entity";
import { Notifications } from "src/database/entities/notifications.entity";
import { Queue } from "bull";
import { InjectQueue } from "@nestjs/bull";
import { retry } from "src/helper/functions";
import { NotEquals } from "class-validator";
import { TraxionrightService } from "./traxionright.service";

@Injectable()
export class InstapayService {
  private INSTAPAY_FEE;
  private BATCH_INSTAPAY_FEE;
  private CTM_URL;
  private BRANKAS_URL;
  private INSTAPAY_URL;
  private AUTH_HEADER;

  private UB_URL;
  private CLIENT_ID;
  private CLIENT_SECRET;
  private PARTNER_ID;
  private USERNAME;
  private PASSWORD;
  private banks;
  private tokenData;
  private routes;
  private MAX_RETRIES = 2;
  private RETRY_DELAY = 500;
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
    @Inject(REDIS_CLIENT)
    private readonly redisClient: Redis,
    @InjectQueue(WALLET_QUEUE)
    private readonly walletQueue: Queue,
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly notificationQueue: Queue,
    @Inject(RABBIT_SERVICE)
    private readonly rabbitClient: ClientProxy,
    private readonly logger: Logger,
    private readonly traxionrightService: TraxionrightService,
  ) {
    this.INSTAPAY_FEE = parseFloat(process.env.INSTAPAY_FEE);
    this.BATCH_INSTAPAY_FEE = parseFloat(process.env.BATCH_INSTAPAY_FEE);
    this.INSTAPAY_URL = process.env.INSTAPAY_URL;
    this.CTM_URL = process.env.CTM_URL;
    this.BRANKAS_URL = process.env.BRANKAS_URL;

    this.UB_URL = process.env.UB_URL;
    this.CLIENT_ID = process.env.UB_CLIENT_ID;
    this.CLIENT_SECRET = process.env.UB_CLIENT_SECRET;
    this.PARTNER_ID = process.env.UB_PARTNER_ID;
    this.USERNAME = process.env.UB_USERNAME;
    this.PASSWORD = process.env.UB_PASSWORD;
    this.MAX_RETRIES = parseInt(process.env.RECEIVE_INSTAPAY_WEBHOOK_MAX_RETRIES || '2', 10);
    this.RETRY_DELAY = parseInt(process.env.RECEIVE_INSTAPAY_WEBHOOK_RETRY_DELAY || '500', 10);
  }

  async retry<T>(
    fn: () => Promise<T>,
    retries = this.MAX_RETRIES,
    delayMs = this.RETRY_DELAY
  ): Promise<T> {
    let attempt = 0;
    while (true) {
      try {
        return await fn();
      } catch (err) {
        attempt++;
        if (attempt > retries) throw err;
        await new Promise((res) => setTimeout(res, delayMs * 2 ** (attempt - 1)));
      }
    }
  }

  async instaPayWebhookProcessing(params) {
    /*
    Params already contains instapay transaction logs id, transaction header id, and transaction details id
    */
    if (params.transactionDetailsId) {
      // check if this is already processed, status 1
      const queryRunner = this.dataSource.createQueryRunner('master');
      await queryRunner.connect();
      const existing = await queryRunner.manager.getRepository(TransactionDetails)
        .findOne({
          where: {
            id: params.transactionDetailsId,
            status: 1
          }
        });
      await queryRunner.release();
      if (existing) {
        this.logger.debug(
          { transactionDetailsId: params.transactionDetailsId, params },
          'Transaction already processed.',
          'Queue Service - InstaPay Webhook'
        );
        return true;
      }
    }
    if (params['isReceiving']) {
      return await this.processCreditTransfer(params);
    } else {
      return await this.checkTransaction(params, params.instapayTransactionLogId);
    }
  }

  async processCreditTransfer(params) {
    const aggregatorId = 2; // defaults to InstaPay
    const accountNumber = params['accountNumber'];
    const pesoAmount = params['amount'];
    const amount = Math.round(parseFloat(pesoAmount) * 100); // convert the value to cents
    const thirdPartyReferenceNumber = params['referenceNumber'];
    const transactionType = params['type'];
    const incomingReferenceLabel = params.referenceLabel ?? null;
    const senderAccountNumber = params.senderAccountNumber ?? null;
    const senderAccountName = params.senderAccountName ?? null;
    const date = params.date ?? null;
    let institutionId = params.institutionID ?? 2122;
    let merchantDetails, transactionReferenceNumber, account, referenceLabelObj, applicationId;
    let transactionDate = date != null ? new Date(date) : new Date();

    try {
      if (params['status'] == 'ACTC') {
        let bic = params?.referenceNumber.slice(8, 19);
        const institution = await this.getBankDataByBic(this.dataSource.manager, bic);

        if (institution) {
          institutionId = institution.id;
        }

        let isPayme = false;
        let isCtm = false;
        let accountIsMobile = false;
        applicationId = 1;

        if (incomingReferenceLabel && incomingReferenceLabel.length > 0) {
          referenceLabelObj = await this.dataSource.manager.getRepository(QrphReferenceLabel)
            .findOne({
              select: {
                id: true,
                applicationId: true,
                referenceLabel: true,
                mode: true,
              },
              where: {
                referenceLabel: incomingReferenceLabel
              }
            });

          if (referenceLabelObj) {
            applicationId = referenceLabelObj.applicationId;
          }
        }

        if (amount < 0) {
          this.logger.error(
            { transactionId: thirdPartyReferenceNumber, ...params },
            'Invalid amount detected.',
            'Queue Service - InstaPay Webhook'
          );
          return false;
        }

        if (accountNumber.length != 16) {
          accountIsMobile = true;
          // make sure mobile number is in the format +639xx1234567
        }

        let qb = this.dataSource.manager.getRepository(User)
          .createQueryBuilder('u')
          .innerJoin('u.person', 'p')
          .leftJoin('p.personContacts', 'pc')
          .leftJoin('p.wallets', 'w');

        if (!accountIsMobile) {
          qb.where('w.accountNumber = :accountNumber', { accountNumber: accountNumber });
        } else {
          qb.where(
            new Brackets((qb) => {
              qb.where('pc.value = :value', { value: accountNumber })
                .andWhere('pc.isActive = :isActive', { isActive: true })
                .andWhere('pc.isPrimary = :isPrimary', { isPrimary: true })
            })
          )
        }

        qb.select([
          'w.id as walletId',
          'p.id as personId',
          'p.personCode as personCode',
          'p.kycStatus as kycStatus',
          'u.id as userId'
        ]);

        account = await qb.getRawOne();

        if (!account) {
          this.logger.error(
            { ...account, ...params },
            'Account cannot be verified.',
            'Queue Service - InstaPay Webhook'
          );
          await this.dataSource.getRepository(TransactionDetails).update({
            id: params.transactionDetailsId
          }, { status: -1 });
          await this.dataSource.getRepository(InstaPayTransactionLogs).update({
            id: params.instapayTransactionLogId
          }, { status: -1 });
          return false;
        }

        if (account.kycStatus != 3) {
          this.logger.debug(
            { transactionId: thirdPartyReferenceNumber, ...params },
            'NOTICE: Person is not yet verified.',
            'Queue Service - InstaPay Webhook'
          );
        }

        merchantDetails = await this.dataSource.manager.getRepository(Merchant)
          .findOne({
            where: {
              personId: account.personId
            },
            select: {
              id: true,
              cashInWebhookURL: true,
              terminalLabel: true,
              personId: true
            }
          });

        const transactionFeeObject = await getTransactionFee(this.dataSource.manager, {
          amount: Math.round(amount),
          institutionId: institutionId,
          transactionCodeId: (transactionType == 'QP2M' ? 14 : 10),
          transactionCode: null,
          applicationId: applicationId,
          userId: null,
          merchantId: merchantDetails?.id || null
        });

        transactionReferenceNumber = await this.generateTransactionReferenceNumber(this.dataSource.manager, applicationId);
        let batchReferenceNumber = uuid();
        let creditToWalletId = account.walletId;
        const transaction_details_id = params.transactionDetailsId;

        const lockKey = `ITP_TXN:${transaction_details_id}:in_progress`;
        const doneKey = `ITP_TXN:${transaction_details_id}:done`;

        const existing = await this.redisClient.exists(doneKey);
        if (existing) {
          this.logger.error(
            { transaction_details_id, params },
            'Transaction already processed.',
            'Queue Service - InstaPay Webhook'
          );
          // remove done key;
          await retry(() => this.redisClient.del(doneKey));
          throw new Error(`Transaction is already done. Check why this is being retried. Transaction ID: ${transaction_details_id}`);
        }

        const lockValue = `${Date.now()}-${Math.random()}`;
        try {
          const lockAcquired = await this.redisClient.set(lockKey, lockValue, 'PX', 30000, 'NX');
          if (!lockAcquired) {
            throw new Error(`Unable to acquire lock for ${lockKey} in processing credit transfer.`);
          }
          const {
            instapayTransactionLogId,
            headerId,
            transactionDetailsId
          } = await this.doUpdateTransaction(
            {
              transactionReferenceNumber,
              thirdPartyReferenceNumber,
              batchReferenceNumber,
              applicationId,
              institutionId,
              aggregatorId,
              senderAccountNumber,
              senderAccountName,
              incomingReferenceLabel,
              referenceLabelObj,
              creditToWalletId,
              transactionType
            }, transactionFeeObject, params
          );

          this.logger.debug(
            {
              ...params,
              response: {
                instapayTransactionLogId,
                headerId,
                transactionDetailsId
              }
            },
            'Successful transaction update for credit transfer processing.',
            'Queue Service - InstaPay Webhook'
          );
        } catch (err) {
          throw err;
        } finally {
          const unlockScript = `
            if redis.call("get", KEYS[1]) == ARGV[1] then
              return redis.call("del", KEYS[1])
            else
              return 0
            end
          `;
          await this.redisClient.eval(unlockScript, 1, lockKey, lockValue);
        }

        this.notifyViaWebhookAndWebsocket({
          transactionReferenceNumber,
          thirdPartyReferenceNumber,
          incomingReferenceLabel,
          referenceLabelObj,
          account,
          applicationId,
          merchantDetails,
          senderAccountName,
          transactionDate,
          pesoAmount,
          accountNumber
        });

        /*
        if (transactionReferenceNumber && account?.walletId) {
          if (merchantDetails) {
            // inform recipient of the transaction via webhook URL, after committing the transaction
            const to = 'WEBHOOK_' + transactionReferenceNumber;
            const jobId = `${to}`;
            await this.notificationQueue.add(SEND_WEBHOOK_NOTIFICATION_TO_QUEUE, {
              webhookUrl: merchantDetails?.cashInWebhookURL,
              merchantId: merchantDetails?.id,
              type: 'cashin',
              payload: {
                transactionReferenceNumber: transactionReferenceNumber,
                aggregatorReferenceNumber: thirdPartyReferenceNumber,
                qrReferenceLabel: incomingReferenceLabel || '',
                status: 1,
                errorCode: params?.errorCode ?? '',
                amount: parseFloat(params['amount'])
              }
            }, {
              jobId: jobId,
              priority: 1,
              removeOnComplete: true
            });

          }
          const newRecipientBalance = await getCurrentBalance(this.dataSource.manager, account.walletId);
          const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
          const peso_amount = await numberFormat(pesoAmount);
          const transfer_date = await dateFormat(transactionDate);

          // inform recipient of the transaction via WebSockets
          let notification_id;
          const notificationInsert = await this.dataSource.query(
            `INSERT INTO Notifications 
            (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
            OUTPUT INSERTED."ID"
            VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
            [
              applicationId,
              account.personCode.toLowerCase(),
              'message',
              'Fund Transfer Notification',
              `You have received PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with Ref. No.: ${transactionReferenceNumber}. Your new balance is PHP ${new_recipient_balance_amount}.`,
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
          if (referenceLabelObj) {
            let notification_id2;
            const notificationInsert = await this.dataSource.query(
              `INSERT INTO Notifications 
              (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
              OUTPUT INSERTED."ID"
              VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
              [
                applicationId,
                account.personCode.toLowerCase(),
                'message',
                'QRPH Payment Notification',
                `You have received a payment of PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with TRX. NO.: ${transactionReferenceNumber} from QR REF.: ${incomingReferenceLabel}.\n\nYour current balance is PHP ${new_recipient_balance_amount}.`,
                null,
                JSON.stringify({
                  transactionReferenceNumber: transactionReferenceNumber,
                  aggregatorReferenceNumber: thirdPartyReferenceNumber,
                  qrReferenceLabel: incomingReferenceLabel || '',
                }),
                false,
                new Date()
              ]
            );
            notification_id2 = notificationInsert[0]?.ID;
            const jobId = `${notification_id2}:${microtime.now()}`;
            await this.notificationQueue.add(SEND_PRIVATE_NOTIFICATION_TO_QUEUE, {
              notificationId: notification_id2
            }, {
              jobId: jobId,
              priority: 10,
              removeOnComplete: true
            });
          }
        }
        */

      } else {
        await this.dataSource.manager.getRepository(InstaPayTransactionLogs)
          .update({ id: params.instapayTransactionLogId }, { status: -1 });

        this.logger.warn(
          { ...params },
          'Unexpected status received.',
          'Queue Service - InstaPay Webhook'
        );
      }

    } catch (error) {
      this.logger.error(
        { ...params, ...error },
        `An error occurred while processing InstaPay Webhook. ${error.message}. ${JSON.stringify(error)} `,
        'Queue Service - InstaPay Webhook - ReceiveCreditTransfer'
      );
      return false;
    }

    return true;
  }

  async notifyViaWebhookAndWebsocket(params: any) {
    const {
      transactionReferenceNumber,
      thirdPartyReferenceNumber,
      incomingReferenceLabel,
      referenceLabelObj,
      account,
      applicationId,
      merchantDetails,
      senderAccountName,
      transactionDate,
      pesoAmount,
      accountNumber
    } = params;

    if (transactionReferenceNumber && account?.walletId) {
      const masterRunner = this.dataSource.createQueryRunner('master');
      await masterRunner.connect();
      const newRecipientBalance = await getCurrentBalance(masterRunner.manager, account.walletId);
      await masterRunner.release();
      const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
      const peso_amount = await numberFormat(pesoAmount);
      const transfer_date = await dateFormat(transactionDate);

      if (merchantDetails) {
        // inform recipient of the transaction via webhook URL, after committing the transaction
        const to = 'WEBHOOK_' + transactionReferenceNumber;
        const jobId = `${to}`;
        await this.notificationQueue.add(SEND_WEBHOOK_NOTIFICATION_TO_QUEUE, {
          webhookUrl: merchantDetails?.cashInWebhookURL,
          merchantId: merchantDetails?.id,
          type: 'cashin',
          payload: {
            transactionReferenceNumber: transactionReferenceNumber,
            aggregatorReferenceNumber: thirdPartyReferenceNumber,
            qrReferenceLabel: incomingReferenceLabel || '',
            status: 1,
            errorCode: params?.errorCode ?? '',
            amount: parseFloat(pesoAmount)
          }
        }, {
          jobId: jobId,
          priority: 1,
          removeOnComplete: true
        });
      }

      if (merchantDetails?.terminalLabel) {
        // send notification to terminal
        this.rabbitClient.send(
          { cmd: 'notify-wallet-balance' },
          {
            terminal: merchantDetails.terminalLabel,
            payload: {
              type: 'wallet.balance',
              data: {
                accountNumber: accountNumber,
                amount: new_recipient_balance_amount
              }
            }
          }
        ).subscribe({
        next: () => console.log('App notification notify wallet balance sent.'),
        error: function(err) { console.log(err); console.log(`App notification notify wallet balance failed. Message: ${err.message}`); },
      });
      }

      // inform recipient of the transaction via WebSockets
      let notification_id;
      const notificationInsert = await this.dataSource.query(
        `INSERT INTO Notifications 
            (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
            OUTPUT INSERTED."ID"
            VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
        [
          applicationId,
          account.personCode.toLowerCase(),
          'message',
          'Fund Transfer Notification',
          `You have received PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with Ref. No.: ${transactionReferenceNumber}. Your new balance is PHP ${new_recipient_balance_amount}.`,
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
      if (referenceLabelObj) {
        let notification_id2;
        const notificationInsert = await this.dataSource.query(
          `INSERT INTO Notifications 
              (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
              OUTPUT INSERTED."ID"
              VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
          [
            applicationId,
            account.personCode.toLowerCase(),
            'message',
            'QRPH Payment Notification',
            `You have received a payment of PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with TRX. NO.: ${transactionReferenceNumber} from QR REF.: ${incomingReferenceLabel}.\n\nYour current balance is PHP ${new_recipient_balance_amount}.`,
            null,
            JSON.stringify({
              transactionReferenceNumber: transactionReferenceNumber,
              aggregatorReferenceNumber: thirdPartyReferenceNumber,
              qrReferenceLabel: incomingReferenceLabel || '',
            }),
            false,
            new Date()
          ]
        );
        notification_id2 = notificationInsert[0]?.ID;
        const jobId = `${notification_id2}:${microtime.now()}`;
        await this.notificationQueue.add(SEND_PRIVATE_NOTIFICATION_TO_QUEUE, {
          notificationId: notification_id2
        }, {
          jobId: jobId,
          priority: 10,
          removeOnComplete: true
        });
      }
    }
  }

  async processInstaPayWebhook(params) {
    delete params.instapayAuth;

    try {
      const result = await this.retry(() =>
        this.dataSource.getRepository(InstaPayTransactionLogs).insert({
          transactionDetails: JSON.stringify(params),
          thirdPartyReferenceNumber: params.referenceNumber,
          senderAccountName: params.senderAccountName,
          senderAccountNumber: params.senderAccountNumber,
          datetimeRecorded: new Date(),
        })
      );

      const instapayTransactionLogId = result.raw[0]?.ID;

      /*
      if (params.accountNumber && params.referenceLabel) {
        const cacheKey = 'VRL:' + params.accountNumber + ':' + params.referenceLabel;
        await this.retry(() => this.redisClient.del(cacheKey));
      }
      */

      if (params['isReceiving']) {
        return await this.receiveCreditTransfer(params, instapayTransactionLogId);
      } else {
        return await this.checkTransaction(params, instapayTransactionLogId);
      }
    } catch (error) {
      this.logger.error(
        { params, error },
        'Error processing InstaPay Webhook: ' + error.message,
        'Queue Service - InstaPay Webhook'
      );
      throw new Error('InstaPay Webhook processing failed. ' + error.message);
    }
  }

  async queryUnprocessedInstapayWebhooks(params) {
    const webhooks = await this.dataSource.getRepository(InstaPayTransactionLogs)
      .find({
        where: {
          status: 0, //IsNull(),
          datetimeRecorded: LessThanOrEqual(params.datetime)
        },
        order: { id: 'ASC' },
        skip: 0,
        take: 300 // only take 300 at a time
      });
    this.logger.debug(
      params,
      'Query unprocessed InstaPay Webhooks params.',
      'Queue Service - InstaPay Webhook'
    );
    if (webhooks.length > 0) {
      /* processing synchronously to avoid database locks */
      for (const webhook of webhooks) {
        if (webhook && webhook.status !== 1) {
          const transaction = await this.dataSource.getRepository(TransactionDetails)
            .findOne({
              where: {
                aggregatorReferenceNumber: webhook.thirdPartyReferenceNumber
              },
              select: {
                id: true,
                status: true
              }
            });
          if (transaction?.id && transaction?.status != null && transaction?.status !== 0) {
            await this.dataSource.getRepository(InstaPayTransactionLogs)
              .update({ id: webhook.id }, { status: 1, transactionId: transaction.id });
          } else {
            await this.reprocessWebhook(webhook);
          }
        }
      }
      return 1;
    } else {
      this.logger.debug(
        params,
        'No unprocessed InstaPay Webhooks found.',
        'Queue Service - InstaPay Webhook'
      );
    }
    return 0;
  }

  async triggerInstaPayWebhook(params) {
    // save this transaction details received for audit
    const webhook = await this.dataSource.getRepository(InstaPayTransactionLogs)
      .findOneBy({
        id: params.id
      });
    if (webhook && webhook.status != 1) {
      const transaction = await this.dataSource.getRepository(TransactionDetails)
        .findOne({
          where: {
            aggregatorReferenceNumber: webhook.thirdPartyReferenceNumber
          },
          select: {
            id: true,
            status: true
          }
        });
      if (transaction?.id) {
        // update the webhook record, since transaction is already updated and webhook is not
        return this.dataSource.getRepository(InstaPayTransactionLogs)
          .update({ id: webhook.id }, { status: 1, transactionId: transaction.id });
      } else {
        return this.reprocessWebhook(webhook);
      }
    }
    this.logger.error(
      { ...params, ...webhook },
      'Webhook not found.',
      'Queue Service - InstaPay Webhook'
    );
    return 0;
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

  async reprocessWebhook(webhook: InstaPayTransactionLogs) {
    let params = JSON.parse(webhook.transactionDetails);
    if (params['isReceiving']) {
      return await this.processCreditTransfer(params);
    } else {
      return await this.checkTransaction(params, webhook.id);
    }
  }

  async generateTransactionReferenceNumber(manager: EntityManager, applicationId: number): Promise<string> {
    try {
      const application = await manager.getRepository(Application).findOne({
        select: {
          code2: true,
        },
        where: {
          id: applicationId
        },
      });
      if (!application) {
        this.logger.error(
          application,
          'Application details not found.',
          'Queue Service - InstaPay Webhook'
        );
      }
      let seconds = await this.toBase36BigInt(BigInt(microtime.now()));
      return `${application.code2}${seconds}`;
    } catch (error) {
      this.logger.error(
        error,
        'Error generating transaction reference number',
        'Queue Service - InstaPay Webhook'
      );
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
      await manager.getRepository(RunningBalance).insert({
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

  async debitFromWalletWithLedgerEntry(
    manager: EntityManager,
    transactionDetailsId: number,
    debitFromWallet: Wallet,
    debitAmount: number,
    totalTransactionFee?: number
  ) {
    try {
      let currentBalance = Number(debitFromWallet.currentBalance);
      let total_debit = Number(debitAmount);
      if (totalTransactionFee) {
        total_debit += Number(totalTransactionFee);
        if (currentBalance >= total_debit) {
          this.logger.debug(
            { currentBalance, total_debit },
            'Debiting transaction fee from wallet (debitFromWallet): ' + debitFromWallet.accountNumber,
            'TraxionPay Service'
          );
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
            creditDebit: 'dr',
            dateTimeCreated: new Date()
          });
          */
        }
      }
      if (currentBalance >= total_debit) {
        this.logger.debug(
          { currentBalance, total_debit },
          'Debiting debit amount from wallet (debitFromWallet): ' + debitFromWallet.accountNumber,
          'TraxionPay Service'
        );

        // use atomic updates
        const updateResult = await manager.createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" - :amount` })
          .where("id = :id", { id: debitFromWallet.id, amount: Math.round(total_debit) })
          .andWhere('currentBalance >= :debit_amount', { debit_amount: Math.round(total_debit) })
          .returning(['currentBalance'])
          .execute();

        if (updateResult.affected === 0) {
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
          ending: updateResult.raw[0].CurrentBalance,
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
          creditDebit: 'dr',
          dateTimeCreated: new Date()
        });
        */
      }
    } catch (error) {
      this.logger.error(
        { transactionDetailsId, debitFromWallet, debitAmount, totalTransactionFee, error },
        'Error debiting from wallet with ledger entry.',
        'Queue Service - InstaPay Webhook'
      );
      throw new RpcException({
        data: { transactionDetailsId, debitFromWallet, debitAmount, totalTransactionFee, error },
        statusCode: HttpStatusCode.UnprocessableEntity,
        code: 422422,
        message: 'Error debiting from wallet with ledger entry. ' + error.message
      });
    }
  }

  async authenticate(auth) {
    this.AUTH_HEADER = {
      Authorization: auth,
      'content-type': 'application/json',
    };
  }

  async getBankDataByBic(manager: EntityManager, bic: string) {
    const institution = await manager.getRepository(Institution)
      .findOne({
        where: {
          bic: bic
        },
        select: {
          id: true,
          name: true,
          bic: true,
          isActive: true
        }
      });
    return institution;
  }

  async doUpdateTransaction(context, transactionFeeObject, params) {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    const {
      transactionReferenceNumber,
      thirdPartyReferenceNumber,
      batchReferenceNumber,
      applicationId,
      institutionId,
      aggregatorId,
      senderAccountNumber,
      senderAccountName,
      incomingReferenceLabel,
      referenceLabelObj,
      creditToWalletId,
      transactionType
    } = context;

    const {
      instapayTransactionLogId,
      headerId,
      transactionDetailsId
    } = params

    const walletRepo = runner.manager.getRepository(Wallet);
    const transactionHeaderRepo = runner.manager.getRepository(TransactionHeader);
    const transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);
    const transactionDate = new Date();

    try {

      const creditToWallet = await walletRepo.findOne({ where: { id: creditToWalletId } });
      if (!creditToWallet) throw new Error('Wallet not found');

      await transactionHeaderRepo.update({
        id: headerId
      }, {
        batchReferenceNumber: batchReferenceNumber,
        transactionCodeId: transactionType == 'QP2M' ? 14 : 10, // ITP103020 | ITP303020 P2P | P2M
        applicationId: applicationId,
        transactionDate: transactionDate,
        remarks: `Received credit transfer from InstaPay; SenderAccountNumber: ${senderAccountNumber}, SenderAccountName: ${senderAccountName}. Ref: ${thirdPartyReferenceNumber}.`,
      });

      await transactionDetailsRepo.update({
        id: transactionDetailsId
      }, {
        transactionReferenceNumber: transactionReferenceNumber,
        institutionId: institutionId,
        aggregatorId: aggregatorId,
        integratorReferenceNumber: incomingReferenceLabel || referenceLabelObj?.referenceLabel || thirdPartyReferenceNumber,
        aggregatorReferenceNumber: thirdPartyReferenceNumber,
        transactionAmount: Math.round(transactionFeeObject.totalAmount),
        transactionFee: Math.round(transactionFeeObject.feeAmount),
        creditToWalletId: creditToWalletId,
        status: 0
      });

      const jobId = `WALLET:CREDIT:${creditToWalletId}:${transactionDetailsId}}`;
      this.walletQueue.add(
        CREDIT_TO_WALLET,
        {
          instapayTransactionLogId: instapayTransactionLogId,
          transactionDetailsId: transactionDetailsId,
          walletId: creditToWalletId,
          amount: Math.round(transactionFeeObject.amount),
          referenceLabelId: referenceLabelObj?.id,
          referenceNumber: thirdPartyReferenceNumber,
          referenceLabelMode: referenceLabelObj?.mode
        },
        {
          jobId: jobId,
          removeOnComplete: true,
          attempts: 1,
          backoff: { type: 'fixed', delay: 500 }
        }
      );
      /*
      try {
        await this.creditToWalletWithLedgerEntry(
          runner.manager,
          transactionDetailsId,
          creditToWallet,
          Math.round(transactionFeeObject.amount)
        );
      } catch (err) {
        this.logger.error(
          { err, transactionDetailsId },
          'Ledger entry failed',
          'Queue Service - InstaPay Webhook'
        );
        throw err;
      }
      if (referenceLabelObj) {
        if (Number(referenceLabelObj.mode) !== 3) {
          await this.dataSource.manager.getRepository(QrphReferenceLabel)
            .update({ id: referenceLabelObj.id }, { aggregatorReferenceNumber: thirdPartyReferenceNumber, isExpired: true });
        } else {
          /* insert an entry to mode 3 fund transfers  *
          await this.dataSource.manager.getRepository(QRPHMode3FundTransfers)
            .insert({
              referenceLabelId: referenceLabelObj.id,
              referenceNumber: thirdPartyReferenceNumber,
              amount: Math.round(transactionFeeObject.amount),
              type: 'cr',
              dateTimeCreated: transactionDate
            });
        }
      }
      */
      await runner.commitTransaction();

    } catch (error) {
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      this.logger.error(
        { ...context, ...error },
        `An error occurred while processing InstaPay Webhook. ${error.message}. ${JSON.stringify(error)} `,
        'Queue Service - InstaPay Webhook - DOTransactionLogic'
      );
    } finally {
      await runner.release();
    }

    return {
      instapayTransactionLogId,
      headerId,
      transactionDetailsId
    };
  }

  async doTransactionLogic(context, transactionFeeObject) {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    const {
      transactionReferenceNumber,
      thirdPartyReferenceNumber,
      batchReferenceNumber,
      applicationId,
      institutionId,
      aggregatorId,
      senderAccountNumber,
      senderAccountName,
      incomingReferenceLabel,
      referenceLabelObj,
      creditToWalletId,
      transactionType
    } = context;

    const walletRepo = runner.manager.getRepository(Wallet);
    const transactionHeaderRepo = runner.manager.getRepository(TransactionHeader);
    const transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);
    const transactionDate = new Date();

    let header_id, transaction_details_id;
    try {

      const creditToWallet = await walletRepo.findOne({ where: { id: creditToWalletId } });
      if (!creditToWallet) throw new Error('Wallet not found');

      await transactionHeaderRepo.insert({
        batchReferenceNumber: batchReferenceNumber,
        transactionCodeId: transactionType == 'QP2M' ? 14 : 10, // ITP103020 | ITP303020 P2P | P2M
        tenderId: 2,
        applicationId: applicationId,
        transactionDate: transactionDate,
        remarks: `Received credit transfer from InstaPay; SenderAccountNumber: ${senderAccountNumber}, SenderAccountName: ${senderAccountName}. Ref: ${thirdPartyReferenceNumber}.`,
        dateTimeCreated: transactionDate
      }).then(result => {
        header_id = result.raw[0].ID;
      });

      await transactionDetailsRepo.insert({
        batchReferenceId: header_id,
        transactionReferenceNumber: transactionReferenceNumber,
        institutionId: institutionId,
        aggregatorId: aggregatorId,
        integratorReferenceNumber: incomingReferenceLabel || referenceLabelObj?.referenceLabel || thirdPartyReferenceNumber,
        aggregatorReferenceNumber: thirdPartyReferenceNumber,
        transactionAmount: Math.round(transactionFeeObject.totalAmount),
        transactionFee: Math.round(transactionFeeObject.feeAmount),
        creditToWalletId: creditToWalletId,
        status: 1,
        remarks: `Received credit transfer from InstaPay; SenderAccountNumber: ${senderAccountNumber}, SenderAccountName: ${senderAccountName}. Ref: ${thirdPartyReferenceNumber}.`,
        dateTimeCreated: transactionDate,
        dateTimeStatusUpdated: transactionDate
      }).then(result => {
        transaction_details_id = result.raw[0].ID;
      });

      await this.creditToWalletWithLedgerEntry(
        runner.manager,
        transaction_details_id,
        creditToWallet,
        Math.round(transactionFeeObject.amount)
      );

      if (referenceLabelObj) {
        if (Number(referenceLabelObj.mode) !== 3) {
          await this.dataSource.manager.getRepository(QrphReferenceLabel)
            .update({ id: referenceLabelObj.id }, { aggregatorReferenceNumber: thirdPartyReferenceNumber, isExpired: true });
        } else {
          /* insert an entry to mode 3 fund transfers  */
          await this.dataSource.manager.getRepository(QRPHMode3FundTransfers)
            .insert({
              referenceLabelId: referenceLabelObj.id,
              referenceNumber: thirdPartyReferenceNumber,
              amount: Math.round(transactionFeeObject.amount),
              type: 'cr',
              dateTimeCreated: transactionDate
            });
        }
      }

      await runner.commitTransaction();

    } catch (error) {
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      this.logger.error(
        { ...context, ...error },
        `An error occurred while processing InstaPay Webhook. ${error.message}. ${JSON.stringify(error)} `,
        'Queue Service - InstaPay Webhook - DOTransactionLogic'
      );
    } finally {
      await runner.release();
    }

    return { header_id, transaction_details_id };
  }

  async receiveCreditTransfer(params, instapayTransactionLogId) {
    const aggregatorId = 2; // defaults to InstaPay
    const accountNumber = params['accountNumber'];
    const pesoAmount = params['amount'];
    const amount = Math.round(parseFloat(pesoAmount) * 100); // convert the value to cents
    const thirdPartyReferenceNumber = params['referenceNumber'];
    const transactionType = params['type'];
    const incomingReferenceLabel = params.referenceLabel ?? null;
    const senderAccountNumber = params.senderAccountNumber ?? null;
    const senderAccountName = params.senderAccountName ?? null;
    const date = params.date ?? null;
    let institutionId = params.institutionID ?? 2122;
    let merchantDetails, transactionReferenceNumber, account, referenceLabelObj, applicationId;
    let transactionDate = date != null ? new Date(date) : new Date();

    try {
      if (params['status'] == 'ACTC') {
        let bic = params?.referenceNumber.slice(8, 19);
        const institution = await this.getBankDataByBic(this.dataSource.manager, bic);

        if (institution) {
          institutionId = institution.id;
        }

        let isPayme = false;
        let isCtm = false;
        let accountIsMobile = false;
        //let transactionFee = 0;
        //let transactionFeeCashout = [];
        applicationId = 1;

        if (incomingReferenceLabel && incomingReferenceLabel.length > 0) {
          referenceLabelObj = await this.dataSource.manager.getRepository(QrphReferenceLabel)
            .findOne({
              select: {
                id: true,
                applicationId: true,
                referenceLabel: true,
                mode: true,
              },
              where: {
                referenceLabel: incomingReferenceLabel
              }
            });

          if (referenceLabelObj) {
            applicationId = referenceLabelObj.applicationId;
            /*
            let referenceData = JSON.parse(referenceLabel.requestPayload);
            if (referenceData?.transactionFee) {
              transactionFee = referenceData.transactionFee;
            }
            if (referenceData?.transactionFeeCashout) {
              transactionFeeCashout.push(referenceData.transactionFeeCashout);
            }
            */
          }
        }

        if (amount < 0) {
          this.logger.error(
            { transactionId: thirdPartyReferenceNumber, ...params },
            'Invalid amount detected.',
            'Queue Service - InstaPay Webhook'
          );
          return false;
        }

        if (accountNumber.length != 16) {
          accountIsMobile = true;
          // make sure mobile number is in the format +639xx1234567
        }

        let qb = this.dataSource.manager.getRepository(User)
          .createQueryBuilder('u')
          .innerJoin('u.person', 'p')
          .leftJoin('p.personContacts', 'pc')
          .leftJoin('p.wallets', 'w');

        if (!accountIsMobile) {
          qb.where('w.accountNumber = :accountNumber', { accountNumber: accountNumber });
        } else {
          qb.where(
            new Brackets((qb) => {
              qb.where('pc.value = :value', { value: accountNumber })
                .andWhere('pc.isActive = :isActive', { isActive: true })
                .andWhere('pc.isPrimary = :isPrimary', { isPrimary: true })
            })
          )
        }

        qb.select([
          'w.id as walletId',
          'p.id as personId',
          'p.personCode as personCode',
          'p.kycStatus as kycStatus',
          'u.id as userId'
        ]);

        account = await qb.getRawOne();

        if (!account) {
          this.logger.error(
            { ...account, ...params },
            'Account cannot be verified.',
            'Queue Service - InstaPay Webhook'
          );
          await this.dataSource.getRepository(InstaPayTransactionLogs).update({
            id: instapayTransactionLogId
          }, { status: -1 });
          return false;
        }

        if (account.kycStatus != 3) {
          this.logger.warn(
            { transactionId: thirdPartyReferenceNumber, ...params },
            'NOTICE: Person is not yet verified.',
            'Queue Service - InstaPay Webhook'
          );
        }

        merchantDetails = await this.dataSource.manager.getRepository(Merchant)
          .findOne({
            where: {
              personId: account.personId
            },
            select: {
              id: true,
              cashInWebhookURL: true,
              personId: true
            }
          });

        const transactionFeeObject = await getTransactionFee(this.dataSource.manager, {
          amount: Math.round(amount),
          institutionId: institutionId,
          transactionCodeId: (transactionType == 'QP2M' ? 14 : 10),
          transactionCode: null,
          applicationId: null,
          userId: null,
          merchantId: merchantDetails?.id || null
        });

        transactionReferenceNumber = await this.generateTransactionReferenceNumber(this.dataSource.manager, applicationId);
        let batchReferenceNumber = uuid();
        let creditToWalletId = account.walletId;

        // call traxionright verify
        await this.traxionrightService.verifyTransaction({
          ...params,
          transactionId: transactionReferenceNumber,
          amount: Number(amount) / 100,
          type: "DEPOSIT",
        });

        const { transaction_details_id } = await this.doTransactionLogic(
          {
            transactionReferenceNumber,
            thirdPartyReferenceNumber,
            batchReferenceNumber,
            applicationId,
            institutionId,
            aggregatorId,
            senderAccountNumber,
            senderAccountName,
            incomingReferenceLabel,
            referenceLabelObj,
            creditToWalletId,
            transactionType
          }, transactionFeeObject
        );

        if (instapayTransactionLogId && transaction_details_id) {
          await this.dataSource.manager.getRepository(InstaPayTransactionLogs)
            .update({ id: instapayTransactionLogId }, { status: 1, transactionId: transaction_details_id });
        }

        if (transactionReferenceNumber && account?.walletId) {
          if (merchantDetails) {
            // inform recipient of the transaction via webhook URL, after committing the transaction
            const to = 'WEBHOOK_' + transactionReferenceNumber;
            const jobId = `${to}`;
            await this.notificationQueue.add(SEND_WEBHOOK_NOTIFICATION_TO_QUEUE, {
              webhookUrl: merchantDetails?.cashInWebhookURL,
              merchantId: merchantDetails?.id,
              type: 'cashin',
              payload: {
                transactionReferenceNumber: transactionReferenceNumber,
                aggregatorReferenceNumber: thirdPartyReferenceNumber,
                qrReferenceLabel: incomingReferenceLabel || '',
                status: 1,
                errorCode: params?.errorCode ?? '',
                amount: parseFloat(params['amount'])
              }
            }, {
              jobId: jobId,
              priority: 1,
              removeOnComplete: true
            });
          }
          const masterRunner = this.dataSource.createQueryRunner('master');
          await masterRunner.connect();
          const newRecipientBalance = await getCurrentBalance(masterRunner.manager, account.walletId);
          await masterRunner.release();
          const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
          const peso_amount = await numberFormat(pesoAmount);
          const transfer_date = await dateFormat(transactionDate);

          // inform recipient of the transaction via WebSockets
          let notification_id;
          const notificationInsert = await this.dataSource.query(
            `INSERT INTO Notifications 
            (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
            OUTPUT INSERTED."ID"
            VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
            [
              applicationId,
              account.personCode.toLowerCase(),
              'message',
              'Fund Transfer Notification',
              `You have received PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with Ref. No.: ${transactionReferenceNumber}. Your new balance is PHP ${new_recipient_balance_amount}.`,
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
          if (referenceLabelObj) {
            let notification_id2;
            const notificationInsert = await this.dataSource.query(
              `INSERT INTO Notifications 
              (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
              OUTPUT INSERTED."ID"
              VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
              [
                applicationId,
                account.personCode.toLowerCase(),
                'message',
                'QRPH Payment Notification',
                `You have received a payment of PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with TRX. NO.: ${transactionReferenceNumber} from QR REF.: ${incomingReferenceLabel}.\n\nYour current balance is PHP ${new_recipient_balance_amount}.`,
                null,
                JSON.stringify({
                  transactionReferenceNumber: transactionReferenceNumber,
                  aggregatorReferenceNumber: thirdPartyReferenceNumber,
                  qrReferenceLabel: incomingReferenceLabel || '',
                }),
                false,
                new Date()
              ]
            );
            notification_id2 = notificationInsert[0]?.ID;
            const jobId2 = `${notification_id2}:${microtime.now()}`;
            await this.notificationQueue.add(SEND_PRIVATE_NOTIFICATION_TO_QUEUE, {
              notificationId: notification_id2
            }, {
              jobId: jobId2,
              priority: 10,
              removeOnComplete: true
            });
          }
        }

        if (transactionType == 'QP2M' && this.CTM_URL?.length > 0) {
          // notify ctm core of the transaction, whether or not it's for them
          let url = this.CTM_URL + 'transaction/qr-ph/webhook/';
          try {
            const ctmResponse = await firstValueFrom(
              this.httpService.post(url, JSON.stringify(params), {
                headers: this.AUTH_HEADER,
              }),
            );
            this.logger.debug(
              { params: params, response: ctmResponse },
              'Successful webhook call response from ctm core.',
              'Queue Service - InstaPay Webhook'
            );
          } catch (error) {
            this.logger.error(
              { ...params, ...error },
              'Webhook call issue with ctm core: ' + error.message,
              'Queue Service - InstaPay Webhook'
            );
          }
        }

        // update traxionright state
        await this.traxionrightService.updateTransactionState({
          transactionId: transactionReferenceNumber,
          state: "SUCCESSFUL",
        });
      } else {
        if (instapayTransactionLogId) {
          await this.dataSource.manager.getRepository(InstaPayTransactionLogs)
            .update({ id: instapayTransactionLogId }, { status: -1 });
        }
        this.logger.warn(
          { ...params },
          'Unexpected status received.',
          'Queue Service - InstaPay Webhook'
        );
      }

    } catch (error) {
      this.logger.error(
        { ...params, ...error },
        `An error occurred while processing InstaPay Webhook. ${error.message}. ${JSON.stringify(error)} `,
        'Queue Service - InstaPay Webhook - ReceiveCreditTransfer'
      );
      return false;
    }

    return true;
  }

  async checkTransaction(params, instapayTransactionLogId) {
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    this.logger.debug(
      { ...params },
      'Check transaction params.',
      'Queue Service - InstaPay Webhook'
    );
    /*
    const aggregatorId = 2; // defaults to InstaPay
    const accountNumber = params['accountNumber'];
    const transactionType = params['type'];
    const senderAccountNumber = params.senderAccountNumber ?? null
    let institutionId = params.institutionID ?? 2122;;
    const senderAccountName = params.senderAccountName ?? null;
    */
    const pesoAmount = params['amount'];
    const amount = parseFloat(pesoAmount) * 100; // convert the value to cents
    const thirdPartyReferenceNumber = params['referenceNumber'];
    const incomingReferenceLabel = params.referenceLabel ?? null;
    let merchantDetails, debitFromWallet, account, applicationId;

    let transactionDate = new Date();

    try {
      let transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);
      let walletRepo = runner.manager.getRepository(Wallet);
      const transaction = await transactionDetailsRepo.findOne({
        where: {
          aggregatorReferenceNumber: thirdPartyReferenceNumber
        },
        select: {
          id: true,
          status: true,
          transactionReferenceNumber: true,
          transactionFee: true,
          batchReferenceId: true,
          debitFromWalletId: true,
          dateTimeCreated: true,
          institutionId: true
        },
        relations: {
          batchReference: true,
        },
      });

      let transactionState;
      applicationId = 1 // default to 1, but will be changed later if found

      if (transaction) {
        applicationId = transaction.batchReference.applicationId;
        debitFromWallet = await walletRepo.findOneBy({ id: transaction.debitFromWalletId });
        merchantDetails = await runner.manager.getRepository(Merchant)
          .findOne({
            where: {
              personId: debitFromWallet?.personId
            },
            select: {
              id: true,
              cashOutWebhookURL: true,
              personId: true
            }
          });
        const currentStatus = transaction.status;

        if (params['status'] === 'ACTC') {
          // update to successful, not receiving so just update wallet with ledger entries
          await transactionDetailsRepo.update({ id: transaction.id }, { status: 1, dateTimeStatusUpdated: new Date() });
          // update ledger and wallet, this is not receiving, so only update if debitfromwalletid is present
          if (debitFromWallet) {
            if (currentStatus == 0) {
              // only update wallet and ledger if status is pending
              await this.debitFromWalletWithLedgerEntry(
                runner.manager,
                transaction.id,
                debitFromWallet,
                amount,
                transaction.transactionFee
              );
            }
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

            account = await runner.manager.getRepository(User)
              .createQueryBuilder('u')
              .innerJoin('u.person', 'p')
              .leftJoin('p.personContacts', 'pc')
              .leftJoin('p.wallets', 'w')
              .where('w.accountNumber = :accountNumber', { accountNumber: debitFromWallet.accountNumber })
              .select([
                'w.id as walletId',
                'p.id as personId',
                'p.personCode as personCode',
                'p.kycStatus as kycStatus',
                'u.id as userId'
              ])
              .getRawOne();
          }

          transactionState = 'SUCCESSFUL';
        } else if (params['status'] === 'RJCT' || params['status'] === 'ACWP' || params['status'] === 'DS24') {
          if (transaction.status == 0) {
            // only update to failed if status is pending
            // update to failed due to rejected or legacy system
            await transactionDetailsRepo.update({ id: transaction.id }, { status: -1, dateTimeStatusUpdated: new Date() });
            if (merchantDetails) {
              // inform recipient of the transaction via webhook URL
              const to = 'WEBHOOK_' + transaction.transactionReferenceNumber;
              const jobId = `${to}`;
              await this.notificationQueue.add(SEND_WEBHOOK_NOTIFICATION_TO_QUEUE, {
                webhookUrl: merchantDetails?.cashOutWebhookURL,
                merchantId: merchantDetails?.id,
                type: 'cashout',
                payload: {
                  transactionReferenceNumber: transaction.transactionReferenceNumber,
                  aggregatorReferenceNumber: thirdPartyReferenceNumber,
                  qrReferenceLabel: incomingReferenceLabel,
                  status: -1,
                  errorCode: params?.errorCode ?? '',
                  amount: parseFloat(params['amount']),
                }
              }, {
                jobId: jobId,
                priority: 1,
                removeOnComplete: true
              });
            }
          }

          transactionState = 'REVERSED';
        } else {
          this.logger.debug(
            { ...params },
            'Received a different status other than ACTC, DS24, RJCT and ACWP.',
            'Queue Service - InstaPay Webhook'
          );
        }

        if (instapayTransactionLogId) {
          await runner.manager.getRepository(InstaPayTransactionLogs)
            .update({ id: instapayTransactionLogId }, { status: 1, transactionId: transaction.id });
        }
      } else {
        if (instapayTransactionLogId) {
          await runner.manager.getRepository(InstaPayTransactionLogs)
            .update({ id: instapayTransactionLogId }, { status: -1 });
        }
        this.logger.error(
          { ...params },
          'Transaction not found.',
          'Queue Service - InstaPay Webhook'
        );
      }

      await runner.commitTransaction();

      // update traxionright state
      await this.traxionrightService.updateTransactionState({
        transactionId: transaction?.transactionReferenceNumber,
        state: transactionState,
      });

      if (transaction && debitFromWallet && account) {
        const masterRunner = this.dataSource.createQueryRunner('master');
        await masterRunner.connect();
        const newRecipientBalance = await getCurrentBalance(masterRunner.manager, debitFromWallet.id);
        await masterRunner.release();
        const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
        const peso_amount = await numberFormat(pesoAmount);
        const transfer_date = await dateFormat(transactionDate);

        // inform recipient of the transaction via WebSockets
        let notification_id;
        const notificationInsert = await this.dataSource.query(
          `INSERT INTO Notifications 
            (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
            OUTPUT INSERTED."ID"
            VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
          [
            applicationId,
            account.personCode.toLowerCase(),
            'message',
            'Fund Transfer Notification',
            `You have sent PHP ${peso_amount} last ${transfer_date} with Ref. No.: ${transaction.transactionReferenceNumber}. Your new balance is PHP ${new_recipient_balance_amount}.`,
            null,
            JSON.stringify({
              transactionReferenceNumber: transaction.transactionReferenceNumber,
              aggregatorReferenceNumber: thirdPartyReferenceNumber,
              qrReferenceLabel: incomingReferenceLabel,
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

        if (incomingReferenceLabel) {
          let referenceLabel = await this.dataSource.getRepository(QrphReferenceLabel)
            .findOne({
              select: {
                applicationId: true,
              },
              where: {
                referenceLabel: incomingReferenceLabel
              }
            });
          let notification_id2;
          const notificationInsert = await this.dataSource.query(
            `INSERT INTO Notifications 
            (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
            OUTPUT INSERTED."ID"
            VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
            [
              referenceLabel?.applicationId || 1,
              account.personCode.toLowerCase(),
              'message',
              'QRPH Payment Notification',
              `You have sent a payment of PHP ${peso_amount} last ${transfer_date} with TRX. NO.: ${transaction.transactionReferenceNumber} from QR REF.: ${incomingReferenceLabel}.\n\nYour current balance is PHP ${new_recipient_balance_amount}.`,
              null,
              JSON.stringify({
                transactionReferenceNumber: transaction.transactionReferenceNumber,
                aggregatorReferenceNumber: thirdPartyReferenceNumber,
                qrReferenceLabel: incomingReferenceLabel
              }),
              false,
              new Date()
            ]
          );
          notification_id2 = notificationInsert[0]?.ID;
          const jobId2 = `${notification_id2}:${microtime.now()}`;
          await this.notificationQueue.add(SEND_PRIVATE_NOTIFICATION_TO_QUEUE, {
            notificationId: notification_id2
          }, {
            jobId: jobId2,
            priority: 10,
            removeOnComplete: true
          });
        }
        if (merchantDetails) {
          // inform recipient of the transaction via webhook URL
          const to = 'WEBHOOK_' + transaction.transactionReferenceNumber;
          const jobId = `${to}`;
          await this.notificationQueue.add(SEND_WEBHOOK_NOTIFICATION_TO_QUEUE, {
            webhookUrl: merchantDetails?.cashOutWebhookURL,
            merchantId: merchantDetails?.id,
            type: 'cashout',
            payload: {
              transactionReferenceNumber: transaction.transactionReferenceNumber,
              aggregatorReferenceNumber: thirdPartyReferenceNumber,
              qrReferenceLabel: incomingReferenceLabel,
              status: 1,
              errorCode: params?.errorCode ?? '',
              amount: parseFloat(params['amount'])
            }
          }, {
            jobId: jobId,
            priority: 1,
            removeOnComplete: true
          });
          /*
          this.client.emit(
            { cmd: 'notify-webhook-recipient' },
            {
              webhookUrl: merchantDetails?.cashOutWebhookURL,
              merchantId: merchantDetails?.id,
              type: 'cashout',
              payload: {
                transactionReferenceNumber: transaction.transactionReferenceNumber,
                aggregatorReferenceNumber: thirdPartyReferenceNumber,
                qrReferenceLabel: incomingReferenceLabel,
                status: 1,
                errorCode: params?.errorCode ?? '',
                amount: parseFloat(params['amount'])
              }
            }
          ).subscribe({
            next: () => this.logger.debug(
              { params },
              `Callback sent successfully for transaction ${transaction.transactionReferenceNumber}.`,
              'Queue Service - Update Transaction'
            ),
            error: (err) => this.logger.error(
              { params, err },
              `Callback failed to send for transaction ${transaction.transactionReferenceNumber}.`,
              'Queue Service - Update Transaction'
            ),
          });
          */
        }
      }

    } catch (error) {
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      this.logger.error(
        { ...params },
        'An error occurred while processing InstaPay Webhook. ' + error.message,
        'Queue Service - InstaPay Webhook - Check Transaction'
      );
      return;
    } finally {
      await runner.release();
    }
    // return whatever
    return {
      isProcessed: true,
    };
  }

}

