import { Injectable } from "@nestjs/common";
import { Queue } from "bull";
import { CALCULATE_TASK, PROCESS_GCASH_NOTIFICATION, TASK_QUEUE, TEST_QUEUE } from "../constants";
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
    this.logger.debug(
      params, 
      'Processing of GCash Notification pushed to Queue.', 
      'Queue Service - GCash'
    );
    const job = await this.taskQueue.add(PROCESS_GCASH_NOTIFICATION, params);
    return ''+job.id || '';
  }

  public async test(params) {
    try {
      this.logger.debug(
        params, 
        'Testing queuing service. (add to task queue)',
        'Queue Service Test'
      );
      const job = await this.taskQueue.add(TEST_QUEUE, params);
      return ''+job.id || '';
    } catch (error) {
      this.logger.error(
        params, 
        'Error adding to task queue. Error: ' + error.message,
        'Queue Service Test'
      );
      throw error;
    }
  }
}