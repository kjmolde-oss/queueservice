import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable, Scope } from "@nestjs/common";
import { PROCESS_DRAGONPAY_NOTIFICATION, PROCESS_GCASH_NOTIFICATION, QUERY_PENDING_GCASH_TRANSACTIONS, TASK_QUEUE, TEST_QUEUE } from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { GCashService } from "./service/gcash.service";
import { DragonPayService } from "./service/dragonpay.service";

@Injectable()
@Processor({ name: TASK_QUEUE, scope: Scope.REQUEST })
export class TaskProcessor {
  constructor(
    private readonly gcashService: GCashService,
    private readonly dragonPayService: DragonPayService,
    private readonly logger: Logger,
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

  @Process(PROCESS_GCASH_NOTIFICATION)
  public async processGCashNotification(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of GCash Notification',
      'Queue Service - GCash'
    );

    // extracting transaction ID for log tracing
    let transactionId = params['request']['body']['merchantTransId'];

    try {
      this.logger.debug(
        { transactionId: transactionId, ...params },
        'Actual Processing of GCash Notification',
        'Queue Service - GCash'
      );
      return this.gcashService.processNotification(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with GCash Notification Processing: " + error.message,
        "Queue Service - GCash"
      );
    }
    return true;
  }

  @Process(PROCESS_DRAGONPAY_NOTIFICATION)
  public async processDragonPayNotification(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of DragonPay Notification',
      'Queue Service - DragonPay'
    );

    // extracting transaction ID for log tracing
    let transactionId = params['txnid'];

    try {
      this.logger.debug(
        { transactionId: transactionId, ...params },
        'Actual Processing of DragonPay Notification',
        'Queue Service - DragonPay'
      );
      return this.dragonPayService.processNotification(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with DragonPay Notification Processing: " + error.message,
        "Queue Service - DragonPay"
      );
    }
    return true;
  }

  @Process(QUERY_PENDING_GCASH_TRANSACTIONS)
  public async queryPendingGCashTransactions(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Query and Processing of Pending GCash Transactions',
      'Queue Service - GCash (pending txns)'
    );
    try {
      return this.gcashService.queryPendingTransactions(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with querying and processing of GCash pending transactions: " + error.message,
      'Queue Service - GCash (pending txns)'
      );
    }
    return true;
  }

  @Process(TEST_QUEUE)
  public async testQueue(job: Job<{ params: any }>) {
    this.logger.debug(
      job.data.params,
      "Testing queue processor health",
      "Queue Test"
    );
    try {
      this.logger.log(
        job,
        "Queue test successful. Job ID: " + job.id,
        "Queue Test"
      );
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with the queue: " + error.message + ". Failed.",
        "Queue Test"
      );
    }
    return true;
  }
}