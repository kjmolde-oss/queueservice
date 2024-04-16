import { Controller } from "@nestjs/common";
import { EventPattern, MessagePattern } from "@nestjs/microservices";
import { TaskService } from "./task.service";
import { Logger } from "nestjs-pino";

@Controller()
export class TaskController {
  constructor(
    private readonly taskService: TaskService,
    private readonly logger: Logger
  ) {}

  @MessagePattern({ cmd: 'process-gcash-notification' })
  async processGCashNotification(params): Promise<string> {
    this.logger.debug(
      params, 
      'Received request to process GCash Notification.', 
      'Queue Service - GCash'
    );
    return await this.taskService.processGCashNotification(params);
  }

  @EventPattern({ cmd: 'health' })
  async test(params): Promise<string> {
    this.logger.debug(
      params, 
      'Requested queue health check.', 
      'Queue Service'
    );
    return await this.taskService.test(params);
  }
}