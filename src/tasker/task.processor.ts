import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Inject, Injectable, Scope } from "@nestjs/common";
import {
  INSTAPAY_WEBHOOK_PROCESSING,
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
  REDIS_CLIENT,
  RETRIGGER_TRANSACTION_CALLBACK,
  RUN_DAILY_ACCOUNTING_CHECKS,
  RUN_MONTHLY_ACCOUNTING_CYCLE,
  SEND_MEMBER_LIST,
  SEND_TRANSACTION_HISTORY_LIST,
  TASK_QUEUE,
  TEST_QUEUE,
  TRANSACTION_DEDUPLICATION,
  TRIGGER_INSTAPAY_WEBHOOK,
  WALLET_BALANCE_UPDATED
} from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { GCashService } from "./service/gcash.service";
import { DragonPayService } from "./service/dragonpay.service";
import { InstapayService } from "./service/instapay.service";
import { TransactionService } from "./service/transaction.service";
import { UnionbankService } from "./service/unionbank.service";
import Redlock, { Lock, ResourceLockedError } from 'redlock';
import Redis from 'ioredis';
import * as moment from 'moment';

@Injectable()
@Processor({ name: TASK_QUEUE, scope: Scope.REQUEST })
export class TaskProcessor {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: Redis,
    private readonly gcashService: GCashService,
    private readonly dragonPayService: DragonPayService,
    private readonly instaPayService: InstapayService,
    private readonly transactionService: TransactionService,
    private readonly unionbankService: UnionbankService,
    private readonly logger: Logger,
  ) { }

  private redlock = new Redlock([ this.redisClient ], {
    retryCount: 0,
    retryDelay: 0,
    retryJitter: 0,
  });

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

  @Process({ name: WALLET_BALANCE_UPDATED, concurrency: 1 })
  public async walletBalanceUpdated(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of request to update running balance of a wallet',
      'Queue Service - Wallet'
    );

    // extracting transaction ID for log tracing
    let transactionId = params['transactionDetailsId'];

    try {
      this.logger.debug(
        { transactionId: transactionId, ...params },
        'Processing of request to update running balance of a wallet',
        'Queue Service - Wallet'
      );
      return this.transactionService.updateRunningBalance(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with GCash Notification Processing: " + error.message,
        "Queue Service - GCash"
      );
    }
    return true;
  }

  @Process({ name: PROCESS_GCASH_NOTIFICATION, concurrency: 10 })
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

  @Process({ name: PROCESS_DRAGONPAY_CASHIN_NOTIFICATION, concurrency: 10 })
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

  @Process({ name: PROCESS_DRAGONPAY_CASHOUT_NOTIFICATION, concurrency: 10 })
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

  @Process({ name: RETRIGGER_TRANSACTION_CALLBACK, concurrency: 5 })
  public async retriggerTransactionCallback(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Retriggering transaction callback',
      'Queue Service - Callback'
    );
    try {
      return this.transactionService.retriggerTransactionCallback(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with retriggering transaction callback: " + error.message,
        'Queue Service - Callback'
      );
    }
    return true;
  }

  @Process({ name: QUERY_PENDING_TRANSACTIONS, concurrency: 1 })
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

  @Process({ name: QUERY_PENDING_GCASH_TRANSACTIONS, concurrency: 1 })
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

  @Process({ name: PROCESS_GCASH_SUCCESS_CALLBACK, concurrency: 1 })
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

  @Process({ name: PROCESS_GCASH_ERROR_CALLBACK, concurrency: 1 })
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

  @Process(RUN_DAILY_ACCOUNTING_CHECKS)
  public async runDailyAccountingCycle(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of Daily Accounting Checks for Duplicate Transactions',
      'Queue Service - TraxionPay Wallets'
    );
    try {
      return this.transactionService.runDailyAccountingChecks(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with running the monthly accounting cycle for wallet balances: " + error.message,
        'Queue Service - TraxionPay Wallets'
      );
    }
    return true;
  }

  @Process({ name: INSTAPAY_WEBHOOK_PROCESSING, concurrency: 10 })
  public async instaPayWebhookProcessing(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of InstaPay Webhook',
      'Queue Service - InstaPay Webhook'
    );

    const referenceNumber = params['referenceNumber'];
    const lockKey = `LOCK:INSTAPAY_WEBHOOK:${referenceNumber}`;

    let redlockLock: Lock;

    try {
      redlockLock = await this.redlock.acquire([lockKey], 3000, { retryCount: 0 });
      await this.instaPayService.instaPayWebhookProcessing(params);
    } catch (err) {
      if (err instanceof ResourceLockedError) {
        this.logger.warn(
          { referenceNumber, params },
          'Duplicating InstaPay Webhook Detected — skipping enqueue.',
          'Queue Service - InstaPay Webhook'
        );
        return false;
      }
      this.logger.error(
        job,
        "Something went wrong with processing of InstaPay Webhook: " + err.message,
        'Queue Service - InstaPay Webhook'
      );
    } finally {
      /* Release the lock only if acquired */
      if (redlockLock) {
        try {
          await redlockLock.release();
        } catch (releaseErr) {
          this.logger.error(
            releaseErr,
            `Failed to release lock for ${lockKey}`,
            'Queue Service - InstaPay Webhook'
          );
        }
      }
    }
    return true;
  }

  @Process({ name: TRANSACTION_DEDUPLICATION, concurrency: 1 })
  public async processTransactionDeduplication(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of transaction deduplication',
      'Queue Service - Deduplication'
    );
    try {
      return this.transactionService.runDeduplication(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with processing of transaction deduplication: " + error.message,
        'Queue Service - Deduplication'
      );
      return false;
    }
    return true;
  }

  @Process({ name: PROCESS_INSTAPAY_WEBHOOK, concurrency: 1 })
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

  @Process({ name: TRIGGER_INSTAPAY_WEBHOOK, concurrency: 1 })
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

  @Process({ name: PROCESS_BULK_DISBURSEMENT, concurrency: 5 })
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

  @Process({ name: QUERY_PENDING_UNIONBANK_TRANSACTIONS, concurrency: 1 })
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

  @Process({ name: QUERY_UNPROCESSED_INSTAPAY_WEBHOOKS, concurrency: 1 })
  public async queryUnprocessedInstapayWebhooks(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Query and Processing of Unprocessed InstaPay Webhooks',
      'Queue Service - InstaPay Webhooks'
    );

    const datetime = params['datetime'];
    const ts = moment(datetime, 'YYYY-MM-DD HH:mm:ss').unix();
    const lockKey = `LOCK:UNPROCESSED_INSTAPAY_WEBHOOKS:${ts}`;

    let redlockLock: Lock;

    try {
      redlockLock = await this.redlock.acquire([lockKey], 3000, { retryCount: 0 });
      return this.instaPayService.queryUnprocessedInstapayWebhooks(params);
    } catch (err) {
      if (err instanceof ResourceLockedError) {
        this.logger.warn(
          { ts, params },
          'Duplicating InstaPay Webhook Detected — skipping enqueue.',
          'Queue Service - InstaPay Webhook'
        );
        return false;
      }
      this.logger.error(
        job,
        "Something went wrong with querying and processing of unprocessed instapay webhooks: " + err.message,
        'Queue Service - InstaPay Webhooks'
      );
    } finally {
      /* Release the lock only if acquired */
      if (redlockLock) {
        try {
          await redlockLock.release();
        } catch (releaseErr) {
          this.logger.error(
            releaseErr,
            `Failed to release lock for ${lockKey}`,
            'Queue Service - InstaPay Webhook'
          );
        }
      }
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

  @Process(SEND_MEMBER_LIST)
  public async sendMemberList(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of Sending Member List',
      'Queue Service - Member List'
    );
    try {
      return this.transactionService.sendMemberList(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with processing of Member List: " + error.message,
        'Queue Service - Member List'
      );
    }
    return true;
  }

  @Process(SEND_TRANSACTION_HISTORY_LIST)
  public async sendTransactionList(job: Job<{ params: any }>) {
    let params = job.data;

    this.logger.debug(
      { params },
      'Processing of Sending Transaction History List',
      'Queue Service - Transaction History List'
    );
    try {
      return this.transactionService.sendTransactionList(params);
    } catch (error) {
      this.logger.error(
        job,
        "Something went wrong with processing of Transaction History List: " + error.message,
        'Queue Service - Transaction History List'
      );
    }
    return true;
  }
}