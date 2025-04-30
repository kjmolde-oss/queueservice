import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable, Scope } from "@nestjs/common";
import { 
  PROCESS_BULK_DISBURSEMENT,
  PROCESS_DRAGONPAY_CASHIN_NOTIFICATION, 
  PROCESS_DRAGONPAY_CASHOUT_NOTIFICATION, 
  PROCESS_GCASH_ERROR_CALLBACK, 
  PROCESS_GCASH_NOTIFICATION, 
  PROCESS_GCASH_SUCCESS_CALLBACK, 
  PROCESS_INSTAPAY_WEBHOOK, 
  QUERY_PENDING_GCASH_TRANSACTIONS, 
  QUERY_PENDING_TRANSACTIONS, 
  QUERY_PENDING_UNIONBANK_TRANSACTIONS, 
  QUERY_UNPROCESSED_INSTAPAY_WEBHOOKS, 
  RUN_MONTHLY_ACCOUNTING_CYCLE, 
  TASK_QUEUE, 
  TEST_QUEUE, 
  TRIGGER_INSTAPAY_WEBHOOK
} from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { GCashService } from "./service/gcash.service";
import { DragonPayService } from "./service/dragonpay.service";
import { InstapayService } from "./service/instapay.service";
import { TransactionService } from "./service/transaction.service";
import { UnionbankService } from "./service/unionbank.service";

@Injectable()
@Processor({ name: TASK_QUEUE, scope: Scope.REQUEST })
export class TaskProcessor {
  constructor(
    private readonly gcashService: GCashService,
    private readonly dragonPayService: DragonPayService,
    private readonly instaPayService: InstapayService,
    private readonly transactionService: TransactionService,
    private readonly unionbankService: UnionbankService,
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

  @Process(PROCESS_DRAGONPAY_CASHIN_NOTIFICATION)
  public async processDragonPayCashInNotification(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of DragonPay CashIn Notification',
      'Queue Service - DragonPay'
    );

    // extracting transaction ID for log tracing
    let transactionId = params['txnid'];

    try {
      this.logger.debug(
        { transactionId: transactionId, ...params },
        'Actual Processing of DragonPay CashIn Notification',
        'Queue Service - DragonPay'
      );
      return this.dragonPayService.processCashInNotification(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with DragonPay CashIn Notification Processing: " + error.message,
        "Queue Service - DragonPay"
      );
    }
    return true;
  }

  @Process(PROCESS_DRAGONPAY_CASHOUT_NOTIFICATION)
  public async processDragonPayCashOutNotification(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Actual Processing of DragonPay CashOut Notification',
      'Queue Service - DragonPay'
    );

    // extracting transaction ID for log tracing
    let transactionId = params['merchantTxnId'];

    try {
      this.logger.debug(
        { transactionId: transactionId, ...params },
        'Actual Processing of DragonPay CashOut Notification',
        'Queue Service - DragonPay'
      );
      return this.dragonPayService.processCashOutNotification(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with DragonPay CashOut Notification Processing: " + error.message,
        "Queue Service - DragonPay"
      );
    }
    return true;
  }

  @Process(QUERY_PENDING_TRANSACTIONS)
  public async queryPendingTransactions(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Query and Processing of Pending Dp/Other Transactions',
      'Queue Service - DPay (pending txns)'
    );
    try {
      return this.transactionService.queryPendingTransactions(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with querying and processing of pending DP/Other transactions: " + error.message,
        'Queue Service - DPay (pending txns)'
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

  @Process(PROCESS_GCASH_SUCCESS_CALLBACK)
  public async processGCashSuccessCallback(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of GCash Success Transaction callback',
      'Queue Service - GCash (callback)'
    );
    try {
      return this.gcashService.processSuccessCallback(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with processing of GCash success transaction callback: " + error.message,
        'Queue Service - GCash (callback)'
      );
    }
    return true;
  }

  @Process(PROCESS_GCASH_ERROR_CALLBACK)
  public async processGCashErrorCallback(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of GCash Error Transaction callback',
      'Queue Service - GCash (callback)'
    );
    try {
      return this.gcashService.processErrorCallback(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with processing of GCash error transaction callback: " + error.message,
        'Queue Service - GCash (callback)'
      );
    }
    return true;
  }

  @Process(RUN_MONTHLY_ACCOUNTING_CYCLE)
  public async runMonthlyAccountingCycle(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of Monthly Accounting Cycle for Wallet Balances',
      'Queue Service - TraxionPay Wallets'
    );
    try {
      return true; //this.transactionService.runMonthlyAccountingCycle(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with running the monthly accounting cycle for wallet balances: " + error.message,
        'Queue Service - TraxionPay Wallets'
      );
    }
    return true;
  }

  @Process(PROCESS_INSTAPAY_WEBHOOK)
  public async processInstaPayWebhook(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of InstaPay Webhook',
      'Queue Service - InstaPay Webhook'
    );
    try {
      return this.instaPayService.processInstaPayWebhook(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with processing of InstaPay Webhook: " + error.message,
        'Queue Service - InstaPay Webhook'
      );
      return false;
    }
    return true;
  }

  @Process(TRIGGER_INSTAPAY_WEBHOOK)
  public async triggerInstaPayWebhook(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of InstaPay Webhook Trigger',
      'Queue Service - InstaPay Webhook'
    );
    try {
      return this.instaPayService.triggerInstaPayWebhook(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with triggering of existing InstaPay Webhook: " + error.message,
        'Queue Service - InstaPay Webhook'
      );
    }
    return true;
  }

  @Process(PROCESS_BULK_DISBURSEMENT)
  public async processBulkDisbursement(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of Bulk Disbursement',
      'Queue Service - Bulk Disbursement'
    );
    try {
      return this.transactionService.processBulkDisbursement(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with processing of Bulk Disbursement: " + error.message,
        'Queue Service - Bulk Disbursement'
      );
    }
    return true;
  }

  @Process(QUERY_PENDING_UNIONBANK_TRANSACTIONS)
  public async queryPendingUnionbankTransactions(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Query and Processing of Pending Unionbank Transactions',
      'Queue Service - Unionbank (pending txns)'
    );
    try {
      return this.unionbankService.queryPendingTransactions(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with querying and processing of Unionbank pending transactions: " + error.message,
        'Queue Service - Unionbank (pending txns)'
      );
    }
    return true;
  }

  @Process(QUERY_UNPROCESSED_INSTAPAY_WEBHOOKS)
  public async queryUnprocessedInstapayWebhooks(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Query and Processing of Unprocessed InstaPay Webhooks',
      'Queue Service - InstaPay Webhooks'
    );
    try {
      return this.instaPayService.queryUnprocessedInstapayWebhooks(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with querying and processing of unprocessed instapay webhooks: " + error.message,
        'Queue Service - InstaPay Webhooks'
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