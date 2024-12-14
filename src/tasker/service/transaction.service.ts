import { HttpService } from "@nestjs/axios";
import { Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { Logger } from "nestjs-pino";
import { BulkDisbursement } from "src/database/entities/bulk.disbursement.entity";
import { DataSource } from "typeorm";

@Injectable()
export class TransactionService {
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
    private readonly logger: Logger

  ) { }

  async runMonthlyAccountingCycle(params) {
    const run_date = params.date;
    
  }

  async processBulkDisbursement(params) {
    const request = await this.dataSource.getRepository(BulkDisbursement)
      .findOneBy({ id: params.id });
      this.logger.debug(
        { ...request },
        'Validate request object.',
        'Queue Service - Transaction Service'
      );
    if (request.type === 'wallet') {
      return await this.processWalletDisbursements(request);
    } else if (request.type === 'interbank') {
      return await this.processInterbankDisbursements(request);
    }
    return true;
  }

  async processWalletDisbursements(bd: BulkDisbursement) {
    this.logger.debug(
      { ...bd },
      'Wallet disbursement processing commences.',
      'Queue Service - Transaction Service'
    );
    
    

  }

  async processInterbankDisbursements(bd: BulkDisbursement) {
    this.logger.debug(
      { ...bd },
      'Interbank disbursement processing commences.',
      'Queue Service - Transaction Service'
    );


  }
}