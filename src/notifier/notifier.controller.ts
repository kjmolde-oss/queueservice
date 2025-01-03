import { Controller } from "@nestjs/common";
import { EventPattern, MessagePattern } from "@nestjs/microservices";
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
  ) {}

  @MessagePattern({ cmd: 'broadcast-app-notification' })
  async broadcastAppNotification(params): Promise<string> {
    this.logger.debug(
      params, 
      'Received request to send Broadcast App Notification.', 
      'Queue Service - Notifier'
    );
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    return await this.notificationService.broadcastNotification(params);
  }

  @MessagePattern({ cmd: 'private-app-notification' })
  async privateAppNotification(params): Promise<string> {
    this.logger.debug(
      params, 
      'Received request to send Private App Notification.', 
      'Queue Service - Notifier'
    );
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    return await this.notificationService.privateNotification(params);
  }

}
