import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable, Scope } from "@nestjs/common";
import {
  NOTIFICATION_QUEUE,
  SEND_NOTIFICATION_TO_QUEUE,
  SEND_PRIVATE_NOTIFICATION_TO_QUEUE,
  SEND_WEBHOOK_NOTIFICATION_TO_QUEUE
} from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { SocketService } from "./service/socket.service";
import { firstValueFrom } from "rxjs";
import { HttpService } from "@nestjs/axios";

@Injectable()
@Processor({ name: NOTIFICATION_QUEUE, scope: Scope.REQUEST })
export class NotificationProcessor {
  constructor(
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

  @Process(SEND_NOTIFICATION_TO_QUEUE)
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

  @Process(SEND_PRIVATE_NOTIFICATION_TO_QUEUE)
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

  @Process(SEND_WEBHOOK_NOTIFICATION_TO_QUEUE)
  public async sendWebhookeNotificationToQueue(job: Job<any>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of Webhook Notification',
      'Queue Service - Notifier'
    );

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
          const thirdPartyResponse = await firstValueFrom(
            this.httpService.post(params.webhookUrl, JSON.stringify(params.payload), {
              timeout: 30000,
              headers: { 'content-type': 'application/json' },
            }),
          );
          this.logger.debug(
            { thirdPartyResponse },
            '3rd Party success webhook call.',
            'Queue Service - InstaPay Webhook'
          );
          return true;
        } catch (error) {
          this.logger.error(
            { payload: params.payload, ...error },
            '3rd Party webhook call issue: ' + error.message,
            'Queue Service - InstaPay Webhook'
          );
        }
      } else {
        this.logger.debug(
          { ...params.payload },
          'User does not have a cash in call back URL.',
          'Queue Service - InstaPay Webhook'
        );
      }
      return false;
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with Webhook Notification Processing: " + error.message,
        "Queue Service - Notifier"
      );
    }
    return false;
  }

}