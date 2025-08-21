import { Controller } from "@nestjs/common";
import { MessagePattern } from "@nestjs/microservices";
import { Logger } from "nestjs-pino";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { ServiceQueueTasks } from "src/database/entities/service.queue.tasks.entity";
import { NotificationService } from "./notifier.service";

@Controller()
export class NotificationController {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly notificationService: NotificationService,
    private readonly logger: Logger
  ) { }

  @MessagePattern({ cmd: 'broadcast-app-notification' })
  async broadcastAppNotification(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to send Broadcast App Notification.',
      'Queue Service - Notifier'
    );
    const jobId = await this.notificationService.broadcastNotification(params);
    await this.dataSource.query(
      `INSERT INTO ServiceQueueTasks (JobID, Payload, Status, DateTimeCreated) 
      VALUES (@0, @1, @2, @3)`,
      [ jobId, JSON.stringify(params), 0, new Date() ]
    );
    /*
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        jobId: jobId,
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    */
    return jobId;
  }

  @MessagePattern({ cmd: 'private-app-notification' })
  async privateAppNotification(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to send Private App Notification.',
      'Queue Service - Notifier'
    );
    const jobId = await this.notificationService.privateNotification(params);
    await this.dataSource.query(
      `INSERT INTO ServiceQueueTasks (JobID, Payload, Status, DateTimeCreated) 
      VALUES (@0, @1, @2, @3)`,
      [ jobId, JSON.stringify(params), 0, new Date() ]
    );
    /*
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        jobId: jobId,
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    */
    return jobId;
  }

  @MessagePattern({ cmd: 'notify-webhook-recipient' })
  async notifyWebhookRecipient(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to notify credit/debit recipient via webhook.',
      'Queue Service - Notifier'
    );
    const jobId = await this.notificationService.notifyWebhookRecipient(params);
    await this.dataSource.query(
      `INSERT INTO ServiceQueueTasks (JobID, Payload, Status, DateTimeCreated) 
      VALUES (@0, @1, @2, @3)`,
      [ jobId, JSON.stringify(params), 0, new Date() ]
    );
    /*
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        jobId: jobId,
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    */
    return jobId;
  }

  @MessagePattern({ cmd: 'instapay-post-to-queue' })
  async instapayPostToQueue(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to post to Instapay API.',
      'Queue Service - Notifier'
    );
    const jobId = await this.notificationService.postToInstapay(params);
    await this.dataSource.query(
      `INSERT INTO ServiceQueueTasks (JobID, Payload, Status, DateTimeCreated) 
      VALUES (@0, @1, @2, @3)`,
      [ jobId, JSON.stringify(params), 0, new Date() ]
    );
    /*
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        jobId: jobId,
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    */
    return jobId;

  }

}
