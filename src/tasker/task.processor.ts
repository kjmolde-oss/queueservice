import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable, Scope } from "@nestjs/common";
import { CALCULATE_TASK, PROCESS_GCASH_NOTIFICATION, TASK_QUEUE } from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { randomUUID } from "crypto";
import { InjectRepository } from "@nestjs/typeorm";
import { BillerCategory } from "src/entities/biller.category.entity";
import { Repository } from "typeorm";

@Injectable()
@Processor({ name: TASK_QUEUE, scope: Scope.REQUEST })
export class TaskProcessor {
  constructor(
    private readonly logger: Logger,
    @InjectRepository(BillerCategory)
    private billerCategoryRepository: Repository<BillerCategory>,
  ) {}

  @OnQueueActive()
  public onActive(job: Job) {
    this.logger.debug(`Processing job ${job.id} of type ${job.name}`);
  }

  @OnQueueCompleted()
  public onComplete(job: Job) {
    this.logger.debug(`Completed job ${job.id} of type ${job.name}`);
  }

  @OnQueueFailed()
  public onError(job: Job<any>, error: any) {
    this.logger.error(
      `Failed job ${job.id} of type ${job.name}: ${error.message}`,
      error.stack,
    );
  }

  @Process(PROCESS_GCASH_NOTIFICATION)
  public async processGCashNotification(job: Job<{ params: any }>) {

    let params = job.data.params;
    let transactionId = params['txnid'];

    this.logger.debug({ transactionId: transactionId, params: params }, 'Actual Processing of GCash Notification', 'Background Task Processing');
    
    // get the transaction details

    // check if failed or successful

    // if successful update the ledger entries and transaction details

    // if failed update transaction details

  }

  @Process(CALCULATE_TASK)
  public async calculate(job: Job<{ params: any }>) {
    this.logger.debug(
      "Calculating on processor...",
    );
    try {
      const data = job.data.params.toString();
      this.logger.debug(job.data.params, 'porcessing task...', 'Task Processing');
      let categories = await this.billerCategoryRepository.find();
      this.logger.debug({ categories }, 'getting all biller categories', 'Task Processing');
      return true;
    } catch {
      this.logger.error(
        "Failed to calculate.",
      );
    }
  }
}