import { Inject, Injectable } from "@nestjs/common";
import { Queue } from "bull";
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
import { InjectQueue } from "@nestjs/bull";
import { Logger } from "nestjs-pino";
import { DataSource } from "typeorm";
import * as microtime from "microtime";

@Injectable()
export class TaskService {
  constructor(
    @InjectQueue(TASK_QUEUE)
    private readonly taskQueue: Queue,
    private readonly logger: Logger,
    private readonly dataSource: DataSource
  ) { }

  public async triggerWalletBalanceUpdated(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Triggering Wallet Balance Updated pushed to Queue.',
      'Queue Service - Wallet Updated'
    );
    const job = await this.taskQueue.add(WALLET_BALANCE_UPDATED, params, {
      priority: 1,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async processGCashNotification(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of GCash Notification pushed to Queue.',
      'Queue Service - GCash'
    );
    const transactionId = params['request']['body']['merchantTransId'];
    const jobId = `GCASH_NOTIF_${transactionId}`;

    const job = await this.taskQueue.add(PROCESS_GCASH_NOTIFICATION, params, {
      jobId: jobId,
      priority: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async processDragonPayCashInNotification(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of DragonPay CashIn Notification pushed to Queue.',
      'Queue Service - DragonPay'
    );
    const transactionId = params.txnid;
    const jobId = `DRAGONPAY_CI_${transactionId}`;

    const job = await this.taskQueue.add(PROCESS_DRAGONPAY_CASHIN_NOTIFICATION, params, {
      jobId: jobId,
      priority: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async processDragonPayCashOutNotification(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of DragonPay CashIn Notification pushed to Queue.',
      'Queue Service - DragonPay'
    );
    const transactionId = params.merchantTxnId;
    const jobId = `DRAGONPAY_CO_${transactionId}`;

    const job = await this.taskQueue.add(PROCESS_DRAGONPAY_CASHOUT_NOTIFICATION, params, {
      jobId: jobId,
      priority: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async queryPendingTransactions(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Query and Processing of DP/Others Pending Transactions pushed to Queue.',
      'Queue Service - GCash (pending txns)'
    );
    const job = await this.taskQueue.add(QUERY_PENDING_TRANSACTIONS, params, {
      priority: 10,
      timeout: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async queryPendingGCashTransactions(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Query and Processing of GCash Pending Transactions pushed to Queue.',
      'Queue Service - GCash (pending txns)'
    );
    const job = await this.taskQueue.add(QUERY_PENDING_GCASH_TRANSACTIONS, params, {
      priority: 10,
      timeout: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async processGCashSuccessCallback(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of GCash Success Callback pushed to Queue.',
      'Queue Service - GCash'
    );
    const job = await this.taskQueue.add(PROCESS_GCASH_SUCCESS_CALLBACK, params, {
      priority: 10,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async processGCashErrorCallback(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of GCash Error Callback pushed to Queue.',
      'Queue Service - GCash'
    );
    const job = await this.taskQueue.add(PROCESS_GCASH_ERROR_CALLBACK, params, {
      priority: 10,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async runMonthlyAccountingCycle(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of the monthly accounting cycle for wallet balances pushed to Queue.',
      'Queue Service - TraxionPay Wallets'
    );
    const job = await this.taskQueue.add(RUN_MONTHLY_ACCOUNTING_CYCLE, params, {
      priority: 10,
      timeout: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async runDailyAccountingChecks(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of the daily accounting checks for duplicate transactions pushed to Queue.',
      'Queue Service - TraxionPay Wallets'
    );

    const timestamp = microtime.now();
    const jobId = `DAILY_DUPLICATE_TXNS_CHECK:${timestamp}`;
    const job = await this.taskQueue.add(RUN_DAILY_ACCOUNTING_CHECKS, params, {
      jobId: jobId,
      priority: 10,
      timeout: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async instaPayWebhookProcessing(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of InstaPay Webhook pushed to Queue.',
      'Queue Service - InstaPay Webhook'
    );
    const referenceNumber = params.referenceNumber;
    const jobId = `INSTAPAY_WEBHOOK_PROCESSING_${referenceNumber}`;

    const job = await this.taskQueue.add(INSTAPAY_WEBHOOK_PROCESSING, params, {
      jobId: jobId,
      priority: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });

    return '' + job.id || '';
  }

  public async processInstaPayWebhook(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of InstaPay Webhook pushed to Queue.',
      'Queue Service - InstaPay Webhook'
    );
    const referenceNumber = params.referenceNumber;
    const jobId = `INSTAPAY_WEBHOOK_${referenceNumber}`;

    const job = await this.taskQueue.add(PROCESS_INSTAPAY_WEBHOOK, params, {
      jobId: jobId,
      priority: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async processInstaPayWebhookTest(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of InstaPay Webhook pushed to Queue.',
      'Queue Service - InstaPay Webhook'
    );
    const referenceNumber = params.referenceNumber;
    const jobId = `INSTAPAY_WEBHOOK_PROCESSING_${referenceNumber}`;

    const job = await this.taskQueue.add(INSTAPAY_WEBHOOK_PROCESSING, params, {
      jobId: jobId,
      priority: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async triggerInstaPayWebhook(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Triggerring of existing InstaPay Webhook pushed to Queue.',
      'Queue Service - InstaPay Webhook'
    );
    const job = await this.taskQueue.add(TRIGGER_INSTAPAY_WEBHOOK, params, {
      priority: 10,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async processBulkDisbursement(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Processing of Bulk Disbursement pushed to Queue.',
      'Queue Service - Bulk Disbursement'
    );
    const job = await this.taskQueue.add(PROCESS_BULK_DISBURSEMENT, params, {
      priority: 0,
      timeout: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async queryPendingUnionbankTransactions(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Query and Processing of Unionbank Pending Transactions pushed to Queue.',
      'Queue Service - Unionbank (pending txns)'
    );
    const job = await this.taskQueue.add(QUERY_PENDING_UNIONBANK_TRANSACTIONS, params, {
      priority: 10,
      timeout: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async queryUnprocessedInstapayWebhooks(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Query and Processing of Unprocessed InstaPay Webhooks pushed to Queue.',
      'Queue Service - InstaPay Webhook'
    );
    const job = await this.taskQueue.add(QUERY_UNPROCESSED_INSTAPAY_WEBHOOKS, params, {
      priority: 1,
      timeout: 0,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async retriggerCallback(params) {
    this.logger.debug(
      { ...params },
      'Retrigger transaction callback pushed to queue.',
      'Queue Service - Callback'
    );
    const job = await this.taskQueue.add(RETRIGGER_TRANSACTION_CALLBACK, params, {
      priority: 10,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async runDeduplication(params) {
    this.logger.debug(
      { ...params },
      'Processing of transaction deduplication.',
      'Queue Service - Deduplication'
    );
    
    const timestamp = microtime.now();
    const jobId = `TRX_DEDUPLICATION_${timestamp}`;

    const job = await this.taskQueue.add(TRANSACTION_DEDUPLICATION, params, {
      jobId: jobId,
      timeout: 0,
      priority: 1,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async test(params) {
    try {
      this.logger.debug(
        { ...params },
        'Testing queuing service. (add to task queue)',
        'Queue Service Test'
      );
      const job = await this.taskQueue.add(TEST_QUEUE, params);
      return '' + job.id || '';
    } catch (error) {
      this.logger.error(
        params,
        'Error adding to task queue. Error: ' + error.message,
        'Queue Service Test'
      );
      throw error;
    }
  }

  public async sendMemberList(params): Promise<string> {
    const job = await this.taskQueue.add(SEND_MEMBER_LIST, params, {
      timeout: 0,
      priority: 10,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }

  public async sendTransactionList(params): Promise<string> {
    const job = await this.taskQueue.add(SEND_TRANSACTION_HISTORY_LIST, params, {
      timeout: 0,
      priority: 10,
      removeOnComplete: {
        age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
      }
    });
    return '' + job.id || '';
  }


}