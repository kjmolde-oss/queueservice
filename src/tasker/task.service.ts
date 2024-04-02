import { Injectable } from "@nestjs/common";
import { Queue } from "bull";
import { CALCULATE_TASK, PROCESS_GCASH_NOTIFICATION, TASK_QUEUE } from "../constants";
import { InjectQueue } from "@nestjs/bull";
import { Logger } from "nestjs-pino";

@Injectable()
export class TaskService {
  constructor(
    @InjectQueue(TASK_QUEUE) 
    private readonly taskQueue: Queue,
    private readonly logger: Logger
  ) {}

  public async processGCashNotification(params): Promise<string> {
    this.logger.debug(params, 'Processing of GCash Notification pushed to Queue.', 'Background Task Processing');
    const job = await this.taskQueue.add(PROCESS_GCASH_NOTIFICATION, params);
    return ''+job.id || '';
  }

  public async calculate(params): Promise<string> {
    try {
      this.logger.debug(
        'Calculating on Task Service',
      );
      const job = await this.taskQueue.add(CALCULATE_TASK, params);
      return ''+job.id || '';
    } catch (error) {
      this.logger.error(
        'Error calculating...' + error.message,
      );
      throw error;
    }
  }
}