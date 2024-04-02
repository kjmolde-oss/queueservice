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
    this.logger.debug(params, 'Received request to process GCash Notification.', 'Background Task Processing');
    return await this.taskService.processGCashNotification(params);
  }

  @EventPattern({ cmd: 'calculate' })
  async calculate(params): Promise<string> {
    this.logger.debug('calculate action on task controller');
    return await this.taskService.calculate(params);
  }
}