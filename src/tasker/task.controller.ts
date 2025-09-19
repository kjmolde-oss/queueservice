import { Controller, Inject } from "@nestjs/common";
import { EventPattern, MessagePattern } from "@nestjs/microservices";
import { TaskService } from "./task.service";
import { Logger } from "nestjs-pino";
import { InjectDataSource } from "@nestjs/typeorm";
import { DataSource } from "typeorm";
import { ServiceQueueTasks } from "src/database/entities/service.queue.tasks.entity";
import { retry } from "src/helper/functions";
import { InstaPayTransactionLogs } from "src/database/entities/instapay.transaction.logs.entity";
import { REDIS_CLIENT } from "src/constants";
import Redis from 'ioredis';
import { TransactionHeader } from "src/database/entities/transaction.header.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";

@Controller()
export class TaskController {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly taskService: TaskService,
    @Inject(REDIS_CLIENT)
    private readonly redisClient: Redis,
    private readonly logger: Logger
  ) { }

  @MessagePattern({ cmd: 'wallet-balance-updated' })
  async triggerWalletBalanceUpdated(params): Promise<string> {
    console.log(params);
    this.logger.debug(
      params,
      'Received notice of updated wallet balance.',
      'Queue Service - Wallet Updated'
    );
    return await this.taskService.triggerWalletBalanceUpdated(params);
  }

  @MessagePattern({ cmd: 'process-gcash-notification' })
  async processGCashNotification(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process GCash Notification.',
      'Queue Service - GCash'
    );
    const jobId = await this.taskService.processGCashNotification(params);
    await this.dataSource.query(
      `INSERT INTO ServiceQueueTasks (JobID, TransactionID, Payload, Status, DateTimeCreated) 
      VALUES (@0, @1, @2, @3, @4)`,
      [ jobId, params['request']['body']['merchantTransId'], JSON.stringify(params), 0, new Date() ]
    );
    /*
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        jobId: jobId,
        transactionId: params['request']['body']['merchantTransId'],
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    */
    return jobId;
  }

  @MessagePattern({ cmd: 'process-dragonpay-cashin-notification' })
  async processDragonPayCashInNotification(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process DragonPay CashIn Notification.',
      'Queue Service - DragonPay'
    );
    const jobId = await this.taskService.processDragonPayCashInNotification(params);
    await this.dataSource.query(
      `INSERT INTO ServiceQueueTasks (JobID, TransactionID, Payload, Status, DateTimeCreated) 
      VALUES (@0, @1, @2, @3, @4)`,
      [ jobId, params.txnid, JSON.stringify(params), 0, new Date() ]
    );
    /*
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        jobId: jobId,
        transactionId: params.txnid,
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    */
    return jobId;
  }

  @MessagePattern({ cmd: 'process-dragonpay-cashout-notification' })
  async processDragonPayCashOutNotification(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process DragonPay CashIOut Notification.',
      'Queue Service - DragonPay'
    );
    const jobId = await this.taskService.processDragonPayCashOutNotification(params);
    await this.dataSource.query(
      `INSERT INTO ServiceQueueTasks (JobID, TransactionID, Payload, Status, DateTimeCreated) 
      VALUES (@0, @1, @2, @3, @4)`,
      [ jobId, params.merchantTxnId, JSON.stringify(params), 0, new Date() ]
    );
    /*
    await this.dataSource.getRepository(ServiceQueueTasks)
      .insert({
        jobId: jobId,
        transactionId: params.merchantTxnId,
        payload: JSON.stringify(params),
        status: 0,
        dateTimeCreated: new Date()
      });
    */
    return jobId;
  }

  @MessagePattern({ cmd: 'query-pending-transactions' })
  async queryPendingTransactions(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to query and process pending Transactions.',
      'Queue Service - Dpay Others (pending txns)'
    );
    return await this.taskService.queryPendingTransactions(params);
  }

  @MessagePattern({ cmd: 'query-pending-gcash-transactions' })
  async queryPendingGCashTransactions(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to query and process pending GCash Transactions.',
      'Queue Service - GCash (pending txns)'
    );
    return await this.taskService.queryPendingGCashTransactions(params);
  }

  @MessagePattern({ cmd: 'process-gcash-success-callback' })
  async processGCashSuccessCallback(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process successful GCash Transaction.',
      'Queue Service - GCash (callback)'
    );
    return await this.taskService.processGCashSuccessCallback(params);
  }

  @MessagePattern({ cmd: 'process-gcash-error-callback' })
  async processGCashErrorCallback(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process failed GCash Transaction.',
      'Queue Service - GCash (callback)'
    );
    return await this.taskService.processGCashErrorCallback(params);
  }

  @MessagePattern({ cmd: 'run-monthly-accounting-cycle' })
  async runMonthlyAccountingCycle(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to run the monthly accounting cycle for wallet balances.',
      'Queue Service - TraxionPay Wallets'
    );
    return await this.taskService.runMonthlyAccountingCycle(params);
  }

  @MessagePattern({ cmd: 'run-daily-accounting-checks' })
  async runDailyAccountingChecks(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to run the daily accounting checks for duplicate transactions.',
      'Queue Service - TraxionPay Wallets'
    );
    return 'true'; //await this.taskService.runDailyAccountingChecks(params);
  }

  @MessagePattern({ cmd: 'process-instapay-webhook' })
  async processInstaPayWebhook(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process InstaPay Webhooks.',
      'Queue Service - InstaPay Webhook'
    );
    return await this.taskService.processInstaPayWebhook(params);
  }

  @MessagePattern({ cmd: 'execute-deduplication' })
  async executeTransactionDeduplication(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to execute transaction deduplication.',
      'Queue Service - InstaPay Webhook'
    );
    return await this.taskService.runDeduplication(params);
  }

  @MessagePattern({ cmd: 'instapay-webhook-processing-trigger' })
  async instaPayWebhookProcessingTrigger(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process InstaPay Webhooks for testing.',
      'Queue Service - InstaPay Webhook'
    );
    return await this.instaPayWebhookProcessing(params);
  }

  @MessagePattern({ cmd: 'instapay-webhook-processing' })
  async instaPayWebhookProcessing(params): Promise<string> {
    /*
    1. Insert to instapay transaction logs
    2. Create transaction header and details
    3. Push to Queue for processing
    4. Update the details of the header and details
    */
    delete params.instapayAuth;
    
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    try {
      const transactionHeaderRepo = runner.manager.getRepository(TransactionHeader);
      const transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);

      const { senderAccountNumber, senderAccountName, referenceNumber } = params;

      const result = await retry(() =>
        runner.manager.getRepository(InstaPayTransactionLogs).insert({
          transactionDetails: JSON.stringify(params),
          thirdPartyReferenceNumber: referenceNumber,
          senderAccountName: senderAccountName,
          senderAccountNumber: senderAccountNumber,
          datetimeRecorded: new Date(),
        })
      );

      const instapayTransactionLogId = result.raw[0]?.ID;

      /*
      if (params.accountNumber && params.referenceLabel) {
        const cacheKey = 'VRL:' + params.accountNumber + ':' + params.referenceLabel;
        await retry(() => this.redisClient.del(cacheKey));
      }
      */

      let headerId, transactionDetailsId;

      if (params['isReceiving']) {
        // insert into transaction headers
        const headerInsert = await this.dataSource.query(
          `INSERT INTO TransactionHeader 
            (TenderID, DateTimeCreated) 
            OUTPUT INSERTED."ID"
            VALUES (@0, @1)`,
          [2, new Date()]
        );
        headerId = headerInsert[0]?.ID;
        /*
        await transactionHeaderRepo.insert({
          tenderId: 2,
          dateTimeCreated: new Date()
        }).then(result => {
          headerId = result.raw[0].ID;
        });
        */
        // insert into transaction details
        const transactionDetailsInsert = await this.dataSource.query(
          `INSERT INTO TransactionDetails 
            (BatchReferenceID, Status, Remarks, ResponsePayloadFromAggregator, DateTimeCreated) 
            OUTPUT INSERTED."ID"
            VALUES (@0, @1, @2, @3, @4)`,
          [
            headerId, 
            0,
            `Received credit transfer from InstaPay; SenderAccountNumber: ${senderAccountNumber}, SenderAccountName: ${senderAccountName}. Ref: ${referenceNumber}.`,
            JSON.stringify(params),
            new Date()
          ]
        );
        transactionDetailsId = transactionDetailsInsert[0]?.ID;
        /*
        await transactionDetailsRepo.insert({
          batchReferenceId: headerId,
          status: 0,
          remarks: `Received credit transfer from InstaPay; SenderAccountNumber: ${senderAccountNumber}, SenderAccountName: ${senderAccountName}. Ref: ${referenceNumber}.`,
          responsePayloadFromAggregator: JSON.stringify(params),
          dateTimeCreated: new Date(),
        }).then(result => {
          transactionDetailsId = result.raw[0].ID;
        });
        */
      }

      await runner.manager.getRepository(InstaPayTransactionLogs).update({
        id: instapayTransactionLogId
      }, {
        transactionId: transactionDetailsId,
        status: 0,
        transactionDetails: JSON.stringify({
          ...params,
          instapayTransactionLogId,
          headerId,
          transactionDetailsId
        },
      )
      });

      await runner.commitTransaction();

      return await this.taskService.instaPayWebhookProcessing({
        ...params,
        instapayTransactionLogId,
        headerId,
        transactionDetailsId
      });
    } catch (error) {
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      this.logger.error(
        { params, error },
        'Error processing InstaPay Webhook on pre-queue: ' + error.message,
        'Queue Service - InstaPay Webhook'
      );
      throw new Error('InstaPay Webhook processing failed. ' + error.message);
    } finally {
      await runner.release();
    }
  }

  @MessagePattern({ cmd: 'process-instapay-webhook-test' })
  async processInstaPayWebhookTest(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process InstaPay Webhooks for testing.',
      'Queue Service - InstaPay Webhook'
    );
    return await this.instaPayWebhookProcessing(params);
  }

  @MessagePattern({ cmd: 'trigger-instapay-webhook' })
  async triggerInstaPayWebhook(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to trigger an existing InstaPay Webhooks.',
      'Queue Service - InstaPay Webhook'
    );
    return await this.taskService.triggerInstaPayWebhook(params);
  }

  @MessagePattern({ cmd: 'process-bulk-disbursement' })
  async processBulkDisbursement(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process Bulk Disbursement Request.',
      'Queue Service - Bulk Disbursement'
    );
    return await this.taskService.processBulkDisbursement(params);
  }

  @MessagePattern({ cmd: 'query-pending-unionbank-transactions' })
  async queryPendingUnionbankTransactions(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to query and process pending Unionbank Transactions.',
      'Queue Service - Unionbank (pending txns)'
    );
    return await this.taskService.queryPendingUnionbankTransactions(params);
  }

  @MessagePattern({ cmd: 'query-unprocessed-instapay-webhooks' })
  async queryUnprocessedInstapayWebhooks(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to query and process instapay webhooks.',
      'Queue Service - Instapay Webhook'
    );
    return await this.taskService.queryUnprocessedInstapayWebhooks(params);
  }

  @EventPattern({ cmd: 'retrigger-callback' })
  async retriggerCallback(params): Promise<string> {
    this.logger.debug(
      params,
      'Retrigger transaction callback.',
      'Queue Service'
    );
    return await this.taskService.retriggerCallback(params);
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

  @MessagePattern({ cmd: 'send-member-list' })
  async sendMemberList(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process Member List.',
      'Queue Service - Member List'
    );
    const jobId = await this.taskService.sendMemberList(params);
    return jobId;
  }

  @MessagePattern({ cmd: 'send-transaction-history' })
  async sendTransactionList(params): Promise<string> {
    this.logger.debug(
      params,
      'Received request to process Transaction History List.',
      'Queue Service - Transaction History List'
    );
    const jobId = await this.taskService.sendTransactionList(params);
    return jobId;
  }

}