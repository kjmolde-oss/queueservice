import { Injectable } from "@nestjs/common";
import { Queue } from "bull";
import { 
  NOTIFICATION_QUEUE,
  SEND_INSTAPAY_POST_TO_QUEUE,
  SEND_NOTIFICATION_TO_QUEUE,
  SEND_PRIVATE_NOTIFICATION_TO_QUEUE,
  SEND_WEBHOOK_NOTIFICATION_TO_QUEUE
} from "../constants";
import { InjectQueue } from "@nestjs/bull";
import { Logger } from "nestjs-pino";

@Injectable()
export class NotificationService {
  constructor(
    @InjectQueue(NOTIFICATION_QUEUE) 
    private readonly notificationQueue: Queue,
    private readonly logger: Logger
  ) {}

  public async broadcastNotification(params): Promise<string> {
    this.logger.debug(
      params, 
      'Processing of Broadcast App Notification pushed to Queue.', 
      'Queue Service - Notifier'
    );
    const job = await this.notificationQueue.add(SEND_NOTIFICATION_TO_QUEUE, params);
    return ''+job.id || '';
  }

  public async privateNotification(params): Promise<string> {
    this.logger.debug(
      params, 
      'Processing of Private App Notification pushed to Queue.', 
      'Queue Service - Notifier'
    );
    const job = await this.notificationQueue.add(SEND_PRIVATE_NOTIFICATION_TO_QUEUE, params);
    return ''+job.id || '';
  }

  public async notifyWebhookRecipient(params): Promise<string> {
    this.logger.debug
    (
      params,
      'Processing of Credit Recipient Notification pushed to Queue.',
      'Queue Service - Notifier'
    );
    const job = await this.notificationQueue.add(SEND_WEBHOOK_NOTIFICATION_TO_QUEUE, params);
    return ''+job.id || ''; 
  }

  public async postToInstapay(params): Promise<string> {
    this.logger.debug
    (
      params,
      'Processing of Instapay Post pushed to Queue.',
      'Queue Service - Notifier'
    );
    const job = await this.notificationQueue.add(SEND_INSTAPAY_POST_TO_QUEUE, params);
    return ''+job.id || ''; 
  }

}