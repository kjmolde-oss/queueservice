import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable } from "@nestjs/common";
import { CREDIT_TO_WALLET, WALLET_QUEUE } from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { DataSource, Transaction } from "typeorm";
import { Wallet } from "src/database/entities/wallet.entity";
import { RunningBalance } from "src/database/entities/running.balance.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { InstaPayTransactionLogs } from "src/database/entities/instapay.transaction.logs.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";

@Injectable()
@Processor(WALLET_QUEUE)
export class WalletProcessor {
  constructor(
    private readonly dataSource: DataSource,
    private readonly logger: Logger
  ) { }

  @OnQueueActive()
  public onActive(job: Job) {
    this.logger.debug(`Processing job ${job.id} of type ${job.name} in Wallet Queue`);
  }

  @OnQueueCompleted()
  public onComplete(job: Job) {
    this.logger.debug(`Completed job ${job.id} of type ${job.name} in Wallet Queue`);
  }

  @OnQueueFailed()
  public onError(job: Job<any>, error: any) {
    this.logger.error(
      `Failed job ${job.id} of type ${job.name}: ${error.message} in Wallet Queue`,
      error.stack,
    );
  }

  @Process({ name: CREDIT_TO_WALLET, concurrency: 1 })
  async handleCreditToWallet(job: Job<{
    walletId: number,
    amount: number,
    transactionDetailsId: number,
    instapayTransactionLogId: number
  }>) {

    const { instapayTransactionLogId, transactionDetailsId, walletId, amount } = job.data;

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    try {
      const credit_amount = Math.round(amount);
      // use atomic updates
      const updateResult = await runner.manager
        .createQueryBuilder()
        .update(Wallet)
        .set({ currentBalance: () => `"currentBalance" + :amount` })
        .where("id = :id", { id: walletId, amount: Math.round(credit_amount) })
        .output('INSERTED.currentBalance')
        .execute();

      const newBalance = updateResult.raw?.[0]?.currentBalance;
      if (newBalance === undefined || newBalance === null) {
        throw new Error(`Failed to update wallet ${walletId} balance`);
      }

      // create a running balance entry
      await runner.manager.getRepository(RunningBalance).insert({
        transactionId: transactionDetailsId,
        walletId: walletId,
        amount: Math.round(credit_amount),
        ending: newBalance,
      });

      // create a ledger entry
      await runner.manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: walletId,
        amount: Math.round(credit_amount),
        creditDebit: 'cr',
        dateTimeCreated: new Date()
      });

      await runner.manager.getRepository(InstaPayTransactionLogs)
        .update(
          { id: instapayTransactionLogId },
          { status: 1, transactionId: transactionDetailsId }
        );

      await runner.manager.getRepository(TransactionDetails)
        .update(
          { id: transactionDetailsId },
          { status: 1, dateTimeStatusUpdated: new Date() }
        );

      await runner.commitTransaction();

      this.logger.debug(
        { transactionDetailsId, walletId, credit_amount },
        `Successful Credit To Wallet processing. ${credit_amount} credited to wallet ${walletId}.`,
        'Queue Service - Wallet Queue - Credit To Wallet'
      );

      return newBalance;

    } catch (error) {
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      this.logger.error(
        { transactionDetailsId, walletId, amount },
        `An error occurred while processing Credit To Wallet. ${error.message}. ${JSON.stringify(error)} `,
        'Queue Service - Wallet Queue - Credit To Wallet'
      );
    } finally {
      await runner.release();
    }
  }
}