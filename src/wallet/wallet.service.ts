import { Inject, Injectable } from "@nestjs/common";
import { Queue } from "bull";
import {
  CREDIT_TO_WALLET,
  WALLET_BALANCE_UPDATED,
  WALLET_QUEUE
} from "../constants";
import { InjectQueue } from "@nestjs/bull";
import { Logger } from "nestjs-pino";
import { DataSource } from "typeorm";
import * as microtime from "microtime";

@Injectable()
export class WalletService {
  constructor(
    @InjectQueue(WALLET_QUEUE)
    private readonly walletQueue: Queue,
    private readonly logger: Logger,
    private readonly dataSource: DataSource
  ) { }

  public async creditToWallet(params): Promise<string> {
    this.logger.debug(
      { ...params },
      'Adding Credit-To-Wallet job to Queue.',
      'Queue Service - Wallet Updated'
    );
    const jobId = `WALLET_${params.walletId}:${params.transactionDetailsId}`;
    const job = await this.walletQueue.add(
      CREDIT_TO_WALLET,
      { ...params },
      {
        jobId: jobId,
        removeOnComplete: true,
        attempts: 3,
        backoff: { type: 'fixed', delay: 500 }
      }
    );
    return '' + job.id || '';
  }
}