import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Inject, Injectable } from "@nestjs/common";
import { CREDIT_TO_WALLET, RABBIT_SERVICE, REDIS_CLIENT, WALLET_QUEUE } from "../constants";
import { Logger } from "nestjs-pino";
import { Job } from "bull";
import { DataSource } from "typeorm";
import { Wallet } from "src/database/entities/wallet.entity";
import { RunningBalance } from "src/database/entities/running.balance.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { InstaPayTransactionLogs } from "src/database/entities/instapay.transaction.logs.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import Redis from "ioredis";
import { QrphReferenceLabel } from "src/database/entities/qrph.reference.label.entity";
import { QRPHMode3FundTransfers } from "src/database/entities/qrph.mode3.fund.transfers.entity";
import { ClientProxy } from "@nestjs/microservices";
import { firstValueFrom } from "rxjs";
import { moneyFormatter } from "src/utils/helper.functions";

@Injectable()
@Processor(WALLET_QUEUE)
export class WalletProcessor {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redisClient: Redis,
    @Inject(RABBIT_SERVICE)
    private readonly rabbitClient: ClientProxy,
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

  @Process({ name: CREDIT_TO_WALLET, concurrency: 10 })
  async handleCreditToWallet(job: Job<{
    walletId: number,
    amount: number,
    transactionDetailsId: number,
    instapayTransactionLogId: number,
    referenceLabelId?: number,
    referenceLabelMode?: number,
    referenceNumber?: string
  }>) {

    const {
      instapayTransactionLogId,
      transactionDetailsId,
      walletId,
      amount,
      referenceLabelId,
      referenceLabelMode,
      referenceNumber // thirdPartyReferenceNumber
    } = job.data;

    const ledgerRepository = this.dataSource.getRepository(Ledger);
    const runningBalanceRepository = this.dataSource.getRepository(RunningBalance);

    const lockKey = `LOCK:WALLET_CREDIT:${transactionDetailsId}`;
    const lockValue = `${Date.now()}-${Math.random()}`;

    // final deduplication
    const queryRunner = this.dataSource.createQueryRunner('master');
    await queryRunner.connect();
    const existing = await queryRunner.manager.getRepository(TransactionDetails).findOneBy({
      id: transactionDetailsId,
      status: 1
    });
    await queryRunner.release();
    if (existing) {
      throw new Error('Existing processed transaction found.');
    }

    try {
      const lockAcquired = await this.redisClient.set(lockKey, lockValue, 'PX', 3000, 'NX');
      if (!lockAcquired) {
        throw new Error(`Unable to acquire lock for ${lockKey} in wallet credit processor.`);
      }

      const credit_amount = Math.round(amount);
      // use atomic updates
      const updateResult = await this.dataSource.manager
        .createQueryBuilder()
        .update(Wallet)
        .set({ currentBalance: () => `"currentBalance" + :amount` })
        .where("id = :id", { id: walletId, amount: credit_amount })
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
        const ledgerInsert = await this.dataSource.query(
          `INSERT INTO Ledger 
          (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
          OUTPUT INSERTED."ID"
          VALUES (@0, @1, @2, @3, @4)`,
          [transactionDetailsId, walletId, credit_amount, 'cr', new Date()]
        );
        ledgerInsertId = (ledgerInsert[0]?.ID) ?? null;
      } catch (err) {
        // Rollback wallet update
        await this.dataSource.manager
          .createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" - :amount` })
          .where("id = :id", { id: walletId, amount: credit_amount })
          .execute();
        throw new Error(`Ledger insert failed, wallet rolled back: ${err.message}`);
      }

      try {
        // create a running balance entry
        const runningBalanceInsert = await this.dataSource.query(
          `INSERT INTO RunningBalance 
          (TransactionID, WalletID, Amount, Ending) 
          OUTPUT INSERTED."ID"
          VALUES (@0, @1, @2, @3)`,
          [transactionDetailsId, walletId, credit_amount, newBalance]
        );
        runningBalanceInsertId = (runningBalanceInsert[0]?.ID) ?? null;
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

      /* set the donekey after transaction is committed */
      await this.redisClient.set(`ITP_TXN:${transactionDetailsId}:done`, 'true', 'EX', 180000); // expire in 3 minutes

      if (referenceLabelId && referenceLabelMode && referenceNumber) {
        if (Number(referenceLabelMode) !== 3) {
          await this.dataSource.manager.getRepository(QrphReferenceLabel)
            .update({ id: referenceLabelId }, { aggregatorReferenceNumber: referenceNumber, isExpired: true });
        } else {
          /* insert an entry to mode 3 fund transfers  */
          await this.dataSource.manager.getRepository(QRPHMode3FundTransfers)
            .insert({
              referenceLabelId: referenceLabelId,
              referenceNumber: referenceNumber,
              amount: credit_amount,
              type: 'cr',
              dateTimeCreated: new Date()
            });
        }
      }

      this.rabbitClient.send(
        { cmd: 'notify-cashin-event' },
        {
          transactionDetailsId: transactionDetailsId,
          walletId: walletId,
          amount: moneyFormatter(credit_amount/100, 2, 'PHP'),
          newBalance: moneyFormatter(newBalance/100, 2, 'PHP')
        }
      ).subscribe({
        next: () => console.log('App Notification cashin event sent.'),
        error: function(err) { console.log(err); console.log(`App Nofication cashin event failed. Message: ${err.message}`); },
      });

      return newBalance;

    } catch (error) {
      this.logger.error(
        { transactionDetailsId, walletId, amount },
        `An error occurred while processing Credit To Wallet. ${error.message}. ${JSON.stringify(error)} `,
        'Queue Service - Wallet Queue - Credit To Wallet'
      );
      throw new Error(`Error processing Credit To Wallet: ${error.message}`);
    } finally {
      const unlockScript = `
        if redis.call("get", KEYS[1]) == ARGV[1] then
          return redis.call("del", KEYS[1])
        else
          return 0
        end
      `;
      await this.redisClient.eval(unlockScript, 1, lockKey, lockValue);
    }
  }
}