import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Inject, Injectable } from "@nestjs/common";
import { CREDIT_TO_WALLET, REDIS_CLIENT, WALLET_QUEUE } from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { DataSource } from "typeorm";
import { Wallet } from "src/database/entities/wallet.entity";
import { RunningBalance } from "src/database/entities/running.balance.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { InstaPayTransactionLogs } from "src/database/entities/instapay.transaction.logs.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import Redlock, { Lock, ResourceLockedError } from 'redlock';
import Redis from "ioredis";

@Injectable()
@Processor(WALLET_QUEUE)
export class WalletProcessor {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: Redis,
    private readonly dataSource: DataSource,
    private readonly logger: Logger
  ) { }

  private redlock = new Redlock([this.redisClient], {
    retryCount: 0,
    retryDelay: 0,
    retryJitter: 0,
  });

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

    const ledgerRepository = this.dataSource.getRepository(Ledger);
    const runningBalanceRepository = this.dataSource.getRepository(RunningBalance);

    const lockKey = `LOCK:WALLET_CREDIT:${transactionDetailsId}`;
    let redlockLock: Lock;

    try {
      redlockLock = await this.redlock.acquire([lockKey], 3000, { retryCount: 0 });

      const credit_amount = Math.round(amount);
      // use atomic updates
      const updateResult = await this.dataSource.manager
        .createQueryBuilder()
        .update(Wallet)
        .set({ currentBalance: () => `"currentBalance" + :amount` })
        .where("id = :id", { id: walletId, amount: Math.round(credit_amount) })
        .output('INSERTED.currentBalance')
        .execute();

      const newBalance = updateResult.raw?.[0]?.currentBalance;
      if (newBalance === undefined || newBalance === null) {
        throw new Error(`Failed to update wallet ${walletId} current balance`);
      }

      let ledgerInsertId: number | null = null;
      let runningBalanceInsertId: number | null = null;

      try {
        // create a ledger entry
        const ledgerInsert = await this.dataSource.manager.getRepository(Ledger).insert({
          transactionId: transactionDetailsId,
          walletId: walletId,
          amount: Math.round(credit_amount),
          creditDebit: 'cr',
          dateTimeCreated: new Date()
        });
        ledgerInsertId = (ledgerInsert.identifiers?.[0]?.id) ?? null;
      } catch (err) {
        // Rollback wallet update
        await this.dataSource.manager
          .createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" - :amount` })
          .where("id = :id", { id: walletId, amount: Math.round(credit_amount) })
          .execute();
        throw new Error(`Ledger insert failed, wallet rolled back: ${err.message}`);
      }

      try {
        // create a running balance entry
        const runningBalanceInsert = await this.dataSource.manager.getRepository(RunningBalance).insert({
          transactionId: transactionDetailsId,
          walletId: walletId,
          amount: Math.round(credit_amount),
          ending: newBalance,
        });

        runningBalanceInsertId = (runningBalanceInsert.identifiers?.[0]?.id) ?? null;
      } catch (err) {
        // Rollback wallet & delete ledger
        await this.dataSource.manager
          .createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" - :amount` })
          .where("id = :walletId", { walletId, amount })
          .execute();

        if (ledgerInsertId != null) {
          await ledgerRepository.delete({ id: ledgerInsertId });
        } else {
          await ledgerRepository.delete({ transactionId: transactionDetailsId });
        }
        throw new Error(`Running balance insert failed, previous steps rolled back: ${err.message}`);
      }

      try {
        await this.dataSource.manager.getRepository(InstaPayTransactionLogs)
          .update(
            { id: instapayTransactionLogId },
            { status: 1, transactionId: transactionDetailsId }
          );
      } catch (err) {
        // Rollback wallet & delete ledger and running balance
        await this.dataSource.manager
          .createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" - :amount` })
          .where("id = :walletId", { walletId, amount })
          .execute();

        if (ledgerInsertId != null) {
          await ledgerRepository.delete({ id: ledgerInsertId });
        } else {
          await ledgerRepository.delete({ transactionId: transactionDetailsId });
        }
        if (runningBalanceInsertId != null) {
          await runningBalanceRepository.delete({ id: runningBalanceInsertId });
        } else {
          await runningBalanceRepository.delete({ transactionId: transactionDetailsId });
        }
        throw new Error(`InstaPayTransactionLogs update failed, previous steps rolled back: ${err.message}`);
      }

      try {
        await this.dataSource.manager.getRepository(TransactionDetails)
          .update(
            { id: transactionDetailsId },
            { status: 1, dateTimeStatusUpdated: new Date() }
          );
      } catch (err) {
        // Rollback wallet & delete ledger, running balance and instapay transaction log
        await this.dataSource.manager
          .createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" - :amount` })
          .where("id = :walletId", { walletId, amount })
          .execute();

        if (ledgerInsertId != null) {
          await ledgerRepository.delete({ id: ledgerInsertId });
        } else {
          await ledgerRepository.delete({ transactionId: transactionDetailsId });
        }
        if (runningBalanceInsertId != null) {
          await runningBalanceRepository.delete({ id: runningBalanceInsertId });
        } else {
          await runningBalanceRepository.delete({ transactionId: transactionDetailsId });
        }
        await this.dataSource.manager.getRepository(InstaPayTransactionLogs)
          .update(
            { id: instapayTransactionLogId },
            { status: 0, transactionId: transactionDetailsId }
          );
        throw new Error(`TransactionDetails update failed, previous steps rolled back: ${err.message}`);
      }

      this.logger.debug(
        { transactionDetailsId, walletId, credit_amount },
        `Successful Credit To Wallet processing. ${credit_amount} credited to wallet ${walletId}.`,
        'Queue Service - Wallet Queue - Credit To Wallet'
      );

      return newBalance;

    } catch (error) {
      if (error instanceof ResourceLockedError) {
        this.logger.warn(
          { instapayTransactionLogId, transactionDetailsId, walletId, amount },
          'Duplicating Wallet Crediting Detected — skipping.',
          'Queue Service - InstaPay Webhook'
        );
        return false;
      }
      this.logger.error(
        { transactionDetailsId, walletId, amount },
        `An error occurred while processing Credit To Wallet. ${error.message}. ${JSON.stringify(error)} `,
        'Queue Service - Wallet Queue - Credit To Wallet'
      );
      throw new Error(`Error processing Credit To Wallet: ${error.message}`);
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
  }
}