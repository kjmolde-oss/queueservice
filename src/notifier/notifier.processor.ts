import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Inject, Injectable, Scope } from "@nestjs/common";
import {
  NOTIFICATION_QUEUE,
  REDIS_CLIENT,
  SEND_INSTAPAY_POST_TO_QUEUE,
  SEND_NOTIFICATION_TO_QUEUE,
  SEND_PRIVATE_NOTIFICATION_TO_QUEUE,
  SEND_WEBHOOK_NOTIFICATION_TO_QUEUE,
  UNLOCK_REDIS_SCRIPT
} from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { SocketService } from "./service/socket.service";
import { catchError, delay, firstValueFrom, mergeMap, retry, retryWhen, scan, throwError, timer } from "rxjs";
import { HttpService } from "@nestjs/axios";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { CallbackTracking } from "src/database/entities/callback.tracking.entity";
import Redis from 'ioredis';

@Injectable()
@Processor({ name: NOTIFICATION_QUEUE, scope: Scope.REQUEST })
export class NotificationProcessor {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: Redis,
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly socketService: SocketService,
    private readonly httpService: HttpService,
    private readonly logger: Logger
  ) { }

  @OnQueueActive()
  public onActive(job: Job) {
    this.logger.debug(
      job.data,
      `Processing job ${job.id} of type ${job.name}`,
      'Queue Service'
    );
  }

  @OnQueueCompleted()
  public onComplete(job: Job) {
    this.logger.debug(
      job.data,
      `Completed job ${job.id} of type ${job.name}`,
      'Queue Service'
    );
  }

  @OnQueueFailed()
  public onError(job: Job<any>, error: any) {
    this.logger.error(
      { ...job, ...error },
      `Failed job ${job.id} of type ${job.name}: ${error.message}`,
      'Queue Service'
    );
  }

  @Process({ name: SEND_NOTIFICATION_TO_QUEUE, concurrency: 10 })
  public async sendNotificationToQueue(job: Job<any>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of App Notification',
      'Queue Service - Notifier'
    );

    // extracting transaction ID for log tracing
    // let transactionId = params['request']['body']['merchantTransId'];

    try {
      this.logger.debug(
        { ...params },
        'Actual Processing of App Notification',
        'Queue Service - Notifier'
      );
      return this.socketService.sendMessage(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with App Notification Processing: " + error.message,
        "Queue Service - Notifier"
      );
    }
    return true;
  }

  @Process({ name: SEND_PRIVATE_NOTIFICATION_TO_QUEUE, concurrency: 10 })
  public async sendPrivateNotificationToQueue(job: Job<any>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of App Notification',
      'Queue Service - Notifier'
    );

    try {
      this.logger.debug(
        { ...params },
        'Actual Processing of App Notification',
        'Queue Service - Notifier'
      );
      return this.socketService.sendMessageToClient(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with App Notification Processing: " + error.message,
        "Queue Service - Notifier"
      );
    }
    return true;
  }

  @Process({ name: SEND_WEBHOOK_NOTIFICATION_TO_QUEUE, concurrency: 20 })
  public async sendWebhookNotificationToQueue(job: Job<any>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of Webhook Notification',
      'Queue Service - Notifier'
    );

    let cbt = await this.dataSource.getRepository(CallbackTracking).findOneBy({
      merchantId: params.merchantId
    });

    const isCashIn = params.payload.type === 'cashin';

    if (cbt) {
      if (cbt.cashInCallbackInactive && params.payload.type === 'cashin') {
        this.logger.warn(
          { ...params },
          `Cash In Callback is deactivated for Merchant: ${cbt.merchantId}.`,
          'Queue Service - Notifier'
        );
        return false;
      } else if (cbt.cashOutCallbackInactive && params.payload.type === 'cashout') {
        this.logger.warn(
          { ...params },
          `Cash Out Callback is deactivated for Merchant: ${cbt.merchantId}.`,
          'Queue Service - Notifier'
        );
        return false;
      }
    }

    try {
      this.logger.debug(
        { ...params },
        'Actual Processing of Webhook Notification',
        'Queue Service - Notifier'
      );
      if (params.webhookUrl) {
        try {
          this.logger.debug(
            { ...params.payload },
            `3rd Party webhook call to ${params.webhookUrl}`,
            'Queue Service - InstaPay Webhook'
          );

          const MAX_RETRIES = parseInt(process.env.BACKOFF_MAX_RETRIES || '3', 10);
          const POWER_DELAY = parseInt(process.env.BACKOFF_POWER_DELAY || '4', 10);
          const INITIAL_DELAY = parseInt(process.env.BACKOFF_INITIAL_DELAY || '60000', 10);

          // exponential backoff retry of 1 minute, 4 minutes and 16 minutes
          const thirdPartyResponse = await firstValueFrom(
            this.httpService.post(params.webhookUrl, JSON.stringify(params.payload), {
              timeout: 10000,
              headers: { 'content-type': 'application/json' },
            }).pipe(
              mergeMap((response) => {
                return response.status >= 200 && response.status < 300
                  ? [response]
                  : throwError(() => new Error('Non-2XX response'));
              }),
              retry({
                count: MAX_RETRIES,
                delay: (error, retryCount) => {
                  const delayTime = INITIAL_DELAY * Math.pow(POWER_DELAY, retryCount);
                  this.logger.error(
                    { merchantId: params.merchantId, url: params.webhookUrl, data: params.payload },
                    `Retrying webhook call... Attempt ${retryCount + 1} after ${delayTime}ms`,
                    'Queue Service - InstaPay Webhook'
                  );
                  return timer(delayTime);
                }
              })
            )
          );
          this.logger.debug(
            { thirdPartyResponse },
            '3rd Party success webhook call.',
            'Queue Service - InstaPay Webhook'
          );
          return true;
        } catch (error) {
          this.logger.error(
            { merchantId: params.merchantId, url: params.webhookUrl, data: params.payload },
            '3rd Party webhook call issue: ' + error.message,
            'Queue Service - InstaPay Webhook'
          );
          let failedCallback = isCashIn ? cbt.failedCashInCallback : cbt.failedCashOutCallback;
          failedCallback += 1;
          await this.dataSource.getRepository(CallbackTracking).update({
            merchantId: params.merchantId
          }, {
            failedCashInCallback: isCashIn ? failedCallback : cbt.failedCashInCallback,
            failedCashOutCallback: isCashIn ? cbt.failedCashOutCallback : failedCallback,
            cashInCallbackInactive: isCashIn && failedCallback >= 2,
            cashOutCallbackInactive: !isCashIn && failedCallback >= 2,
            cashInCallbackDateDeactivated: isCashIn && failedCallback >= 2 ? new Date() : null,
            cashOutCallbackDateDeactivated: !isCashIn && failedCallback >= 2 ? new Date() : null,
          });
          throw new Error('3rd Party webhook call issue: ' + error.message);
        }
      } else {
        this.logger.debug(
          { ...params.payload },
          'User does not have a call back URL.',
          'Queue Service - InstaPay Webhook'
        );
      }
      throw new Error('User does not have a call back URL.');
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with Webhook Notification Processing: " + error.message,
        "Queue Service - Notifier"
      );
    }
    throw new Error("Something went wrong with Webhook Notification Processing.");
  }

  // Process for sending InstaPay POST to Queue
  // This is used for sending the POST request to the InstaPay API
  // This may update the transaction details table once the POST request is successful
  @Process({ name: SEND_INSTAPAY_POST_TO_QUEUE, concurrency: 1 })
  public async sendInstapayPostToQueue(job: Job<any>) {
    let params = job.data;
    /* params url, data, headers, transactionId */
    this.logger.debug(
      { params },
      'Actual Processing of Instapay API posting',
      'Queue Service - InstaPost'
    );

    try {
      this.logger.debug(
        { ...params },
        'Actual Processing of Instapay API posting',
        'Queue Service - InstaPost'
      );
      if (params.url) {
        const lockKey = `LOCK:${params.transactionReferenceNumber}`;
        const lockValue = `${Date.now()}-${params.transactionReferenceNumber}`;
        try {
          this.logger.debug(
            { data: params.data },
            `POST call to ${params.url}`,
            'Queue Service - InstaPost'
          );
          const lockAcquired = await this.redisClient.set(lockKey, lockValue, 'PX', 60000, 'NX');
          if (!lockAcquired) {
            throw new Error(`Unable to acquire lock for ${lockKey} in instapay webhook processing`);
          }

          const MAX_RETRIES = parseInt(process.env.INSTAPOST_BACKOFF_MAX_RETRIES || '1', 10);
          const POWER_DELAY = parseInt(process.env.INSTAPOST_BACKOFF_POWER_DELAY || '1', 10);
          const INITIAL_DELAY = parseInt(process.env.INSTAPOST_BACKOFF_INITIAL_DELAY || '5000', 10);

          // exponential backoff retry of 1 minute
          const instaResponse = await firstValueFrom(
            this.httpService.post(params.url, params.data, {
              timeout: 30000,
              headers: params.headers,
            }).pipe(
              mergeMap((response) => {
                return response.status >= 200 && response.status < 300
                  ? [response]
                  : throwError(() => new Error('Non-2XX response'));
              }),
              retry({
                count: MAX_RETRIES,
                delay: (error, retryCount) => {
                  const delayTime = INITIAL_DELAY * Math.pow(POWER_DELAY, retryCount);
                  this.logger.warn(
                    { ...params, ...error },
                    `Retrying InstaPost call... Attempt ${retryCount + 1} after ${delayTime}ms`,
                    'Queue Service - InstaPost'
                  );
                  return timer(delayTime);
                }
              })
            )
          );
          this.logger.debug(
            { instaResponse },
            'InstaPost success call.',
            'Queue Service - InstaPost'
          );
          return true;
        } catch (error) {
          this.logger.error(
            { ...params },
            'InstaPost call issue: ' + error.message,
            'Queue Service - InstaPost'
          );
          // console.log(error);
          if (error) {
            // received a non 2XX response, force fail the transaction
            const reference_number = params.transactionId;
            await this.dataSource.getRepository(TransactionDetails)
              .update({
                id: reference_number
              }, {
                status: -1,
                dateTimeStatusUpdated: new Date()
              });
            this.logger.error(
              { error, params },
              `Force failed InstaPay transaction ${reference_number}.`,
              'Queue Service - InstaPost'
            );
          }
          return false;
        } finally {
          await this.redisClient.eval(UNLOCK_REDIS_SCRIPT, 1, lockKey, lockValue);
        }
      } else {
        this.logger.debug(
          { ...params },
          'URL was not provided.',
          'Queue Service - InstaPost'
        );
      }
      return false;
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with InstaPay Post to Queue Processing: " + error.message,
        'Queue Service - InstaPost'
      );
    }
    return false;
  }

}