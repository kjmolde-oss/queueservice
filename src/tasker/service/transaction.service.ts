import { HttpService } from "@nestjs/axios";
import { HttpStatus, Inject, Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { Logger } from "nestjs-pino";
import { BulkDisbursement } from "src/database/entities/bulk.disbursement.entity";
import { Merchant } from "src/database/entities/merchant.entity";
import { TransactionCode } from "src/database/entities/transaction.code.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { TransactionHeader } from "src/database/entities/transaction.header.entity";
import { Wallet } from "src/database/entities/wallet.entity";
import { InstitutionsList, TPAY_BIC } from "src/utils/enum/institutions.enum";
import { getInstaPayAuthToken, getPersonsTransactionalDetails, getTransactionFee, numberFormat, parseExcelFromURL, SUPPORTED_CURRENCIES, moneyFormatter, checkMerchantReferenceNumberTransactions, ctypeDigitsExtended, isValidPurpose } from "src/utils/helper.functions";
import { Between, Brackets, DataSource, EntityManager, LessThan, LessThanOrEqual, MoreThanOrEqual } from "typeorm";
import * as moment from "moment";
import * as microtime from "microtime";
import { v4 as uuid } from "uuid";
import { Application } from "src/database/entities/application.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { WalletScopePerType } from "src/database/entities/wallet.scope.per.type.entity";
import { Institution } from "src/database/entities/institution.entity";
import { first, firstValueFrom } from "rxjs";
import { BulkDisbursementItems } from "src/database/entities/bulk.disbursement.item.entity";
import { AccountingFailedAuditLogs } from "src/database/entities/accounting.failed.audit.logs.entity";
import { MonthlyWalletBalances } from "src/database/entities/monthly.wallet.balances.entity";
import { DeletedTransactions } from "src/database/entities/deleted.transactions.entity";
import { InstapayTransactionChecks } from "src/database/entities/instapay.transaction.checks.entity";
import { InstaPayTransactionLogs } from "src/database/entities/instapay.transaction.logs.entity";
import { ClientProxy, RpcException } from "@nestjs/microservices";
import { HttpStatusCode } from "axios";
import { ExcelService } from "./excel.service";
import { Person } from "src/database/entities/person.entity";
import { MailService } from "src/mailer/mail.service";
import { PersonContact } from "src/database/entities/person.contact.entity";
import { RunningBalance } from "src/database/entities/running.balance.entity";
import * as fs from 'fs';
import * as path from 'path';
import { Notifications } from "src/database/entities/notifications.entity";
import { NOTIFICATION_QUEUE, SEND_PRIVATE_NOTIFICATION_TO_QUEUE } from "src/constants";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { formatDateYmd, isEmpty, isValidYYYYMMDD } from "src/helper/functions";

const promiseLimit = require('promise-limit');

@Injectable()
export class TransactionService {

  private INSTAPAY_URL;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    @Inject('INTERNAL_SERVICE')
    private readonly client: ClientProxy,
    @InjectQueue(NOTIFICATION_QUEUE)
    private readonly notificationQueue: Queue,
    private readonly httpService: HttpService,
    private readonly logger: Logger,
    private readonly excelService: ExcelService,
    private readonly mailService: MailService

  ) {
    this.INSTAPAY_URL = process.env.INSTAPAY_URL;
  }

  async retriggerTransactionCallback(params) {

    const transactionRepository = this.dataSource.getRepository(TransactionDetails);
    const walletRepository = this.dataSource.getRepository(Wallet);
    const merchantRepository = this.dataSource.getRepository(Merchant);

    /* params.transactionDetailsId */
    const transaction = await transactionRepository.findOneBy({ id: params.transactionDetailsId });
    if (!transaction) {
      this.logger.error(
        { params },
        `Transaction not found.`,
        'Queue Service - Retrigger Callback'
      );
    }
    if (transaction.creditToWalletId) {
      const walletDetails = await walletRepository.findOneBy({ id: transaction.creditToWalletId });
      const merchantDetails = await merchantRepository.findOneBy({ personId: walletDetails.personId });
      if (merchantDetails) {
        this.client.emit(
          { cmd: 'notify-webhook-recipient' },
          {
            webhookUrl: merchantDetails.cashInWebhookURL,
            merchantId: merchantDetails.id,
            type: 'cashin',
            payload: {
              transactionReferenceNumber: transaction.transactionReferenceNumber,
              aggregatorReferenceNumber: transaction.aggregatorReferenceNumber,
              qrReferenceLabel: transaction.integratorReferenceNumber,
              status: transaction.status,
              errorCode: '',
              amount: await numberFormat(transaction.transactionAmount / 100)
            }
          }
        ).subscribe({
          next: () => this.logger.debug(
            { params },
            `Callback retrigger sent successfully for transaction ${transaction.transactionReferenceNumber}.`,
            'Queue Service - Retrigger Callback'
          ),
          error: (err) => this.logger.error(
            { params, err },
            `Callback retrigger failed for transaction ${transaction.transactionReferenceNumber}.`,
            'Queue Service - Retrigger Callback'
          ),
        });
      }
    }
    this.logger.error(
      { params },
      `Callback retrigger failed. Missing transaction details.`,
      'Queue Service - Retrigger Callback'
    )
  }

  async runDeduplication(params) {
    /** params.runDate, params.references */
    /** process in chunks of 1000 concurrency of 2 and process items in concurrency 3*/
    const transactionRepository = this.dataSource.getRepository(TransactionDetails);

    function chunkArray<T>(arr: T[], size: number): T[][] {
      const chunks: T[][] = [];
      for (let i = 0; i < arr.length; i += size) {
        chunks.push(arr.slice(i, i + size));
      }
      return chunks;
    }

    const limit = promiseLimit(2);

    const processTransactionSafely = async (transaction: TransactionDetails): Promise<void> => {
      try {
        await this.processTransaction(transaction);
      } catch (err) {
        this.logger.error(
          { transactionId: transaction.id, error: err },
          'Failed to process transaction',
          'Queue Service - Deduplication'
        );
      }
    };

    const processItem = async (item: string): Promise<string> => {
      const transactions = await transactionRepository.find({
        where: {
          status: 1,
          aggregatorReferenceNumber: item,
          aggregatorId: 2
        }
      });

      if (transactions?.length) {
        await Promise.all(
          transactions.map(transaction =>
            limit(() => processTransactionSafely(transaction))
          )
        );
      } else {
        this.logger.error(
          { item },
          `Transactions not found for aggregator reference number: ${item}`,
          'Queue Service - Deduplication'
        );
      }
      return `Processed: ${item}`;
    };

    const references = params?.references ?? [];
    this.logger.error(
      { params, references },
      `Deduplication References`,
      'Queue Service - Deduplication'
    );

    const chunks = chunkArray(references, 50); // per fives
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      this.logger.debug(
        {},
        `Processing chunk ${i + 1}/${chunks.length}`,
        'Queue Service - Deduplication'
      );

      const results = await Promise.all(
        chunk.map((item: string) => limit(() => processItem(item)))
      );

      this.logger.debug(
        {},
        `Finished chunk ${i + 1}: ${results.length} items`,
        'Queue Service - Deduplication'
      );
    }
  }

  async processTransaction(transaction: TransactionDetails) {

    const aggregatorReferenceNumber = transaction.aggregatorReferenceNumber;

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    const transactionHeaderRepository = runner.manager.getRepository(TransactionHeader);
    const transactionRepository = runner.manager.getRepository(TransactionDetails);
    const deletedTransactionsRepository = runner.manager.getRepository(DeletedTransactions);
    const instapayTransactionLogs = runner.manager.getRepository(InstaPayTransactionLogs);
    const ledgerRepository = runner.manager.getRepository(Ledger);
    const walletRepository = runner.manager.getRepository(Wallet);

    try {
      const instapayTransaction = await instapayTransactionLogs
        .findOne({
          where: {
            thirdPartyReferenceNumber: aggregatorReferenceNumber,
            status: 1,
          },
          select: {
            id: true,
            transactionId: true,
          },
        });

      if (instapayTransaction && transaction.id != null && instapayTransaction.transactionId !== transaction.id) {
        const referenceDetails = await transactionHeaderRepository.findOne({
          where: {
            id: transaction.batchReferenceId,
          }
        });

        if (!referenceDetails) {
          this.logger.warn(
            { transactionId: transaction.id },
            'Reference details not found for the given batchReferenceId.',
            'Queue Service - Transaction Service'
          );
          return false;
        }

        // save the transaction data in the deleted transactions table
        await deletedTransactionsRepository.insert({
          headerId: transaction.batchReferenceId,
          batchReferenceNumber: referenceDetails.batchReferenceNumber,
          transactionDate: referenceDetails.transactionDate,
          createdByUserId: referenceDetails.createdByUserId,
          modifiedByUserId: referenceDetails.modifiedByUserId,
          remarks: referenceDetails.remarks,
          transactionCodeId: referenceDetails.transactionCodeId,
          tenderId: referenceDetails.tenderId,
          applicationId: referenceDetails.applicationId,
          transactionReferenceNumber: transaction.transactionReferenceNumber,
          integratorReferenceNumber: transaction.integratorReferenceNumber,
          aggregatorReferenceNumber: transaction.aggregatorReferenceNumber,
          transactionAmount: transaction.transactionAmount,
          transactionFee: transaction.transactionFee,
          otherDetails: transaction.otherDetails,
          requestPayloadToAggregator: transaction.requestPayloadToAggregator,
          responsePayloadFromAggregator: transaction.responsePayloadFromAggregator,
          messageToRecipient: transaction.messageToRecipient,
          status: transaction.status,
          transactionRemarks: transaction.remarks,
          institutionId: transaction.institutionId,
          aggregatorId: transaction.aggregatorId,
          debitFromWalletId: transaction.debitFromWalletId,
          creditToWalletId: transaction.creditToWalletId,
          dateTimeCreated: transaction.dateTimeCreated,
          dateTimeStatusUpdated: transaction.dateTimeStatusUpdated
        });

        // delete the transaction in transaction details
        await transactionRepository.delete({ id: transaction.id });
        // delete the header data
        await transactionHeaderRepository.delete({ id: referenceDetails.id });
        // get the ledger entries
        const ledgerEntries = await ledgerRepository
          .find({
            where: {
              transactionId: transaction.id,
            },
          });

        // revert the ledger entries, if the wallet was deducted add the amount back to the wallet, otherwise vice versa
        await Promise.all(
          ledgerEntries.map(async (ledgerEntry) => {
            if (ledgerEntry.creditDebit === 'cr') {
              const debitResult = await walletRepository
                .createQueryBuilder()
                .update()
                .set({ currentBalance: () => `currentBalance - ${ledgerEntry.amount}` })
                .where('id = :walletId', { walletId: ledgerEntry.walletId })
                .andWhere('currentBalance >= :amount', { amount: Math.round(ledgerEntry.amount) })
                .execute();
              if (debitResult.affected === 0) {
                throw new RpcException({
                  data: { ...transaction },
                  statusCode: HttpStatusCode.NotModified,
                  code: 409090,
                  message: 'Concurrency conflict or Insufficient fund in wallet ID: ' + ledgerEntry.walletId
                });
              }
            } else {
              await walletRepository
                .createQueryBuilder()
                .update()
                .set({ currentBalance: () => `currentBalance + ${ledgerEntry.amount}` })
                .where('id = :walletId', { walletId: ledgerEntry.walletId })
                .execute();
            }
          })
        );
        // delete the ledger entries
        await ledgerRepository.delete({ transactionId: transaction.id });
      } else {
        /* This only deletes the duplicated ledger entries */
        const ledgers = await ledgerRepository
          .find({
            where: {
              transactionId: transaction.id,
            }
          });
        /* check if this is a credit or debit, CreditToWallet / DebitFromWallet */
        if (transaction.creditToWalletId) { // credit
          if (ledgers.length > 1) {
            /* delete others except first 1 */
            const [, ...remaining] = ledgers; // skip the first item 
            await Promise.all(
              remaining.map(async (ledgerEntry) => {
                if (ledgerEntry.creditDebit === 'cr') {
                  const debitResult = await walletRepository
                    .createQueryBuilder()
                    .update()
                    .set({ currentBalance: () => `currentBalance - ${ledgerEntry.amount}` })
                    .where('id = :walletId', { walletId: ledgerEntry.walletId })
                    .andWhere('currentBalance >= :amount', { amount: Math.round(ledgerEntry.amount) })
                    .execute();
                  if (debitResult.affected === 0) {
                    throw new RpcException({
                      data: { ...transaction },
                      statusCode: HttpStatusCode.NotModified,
                      code: 409090,
                      message: 'Concurrency conflict or Insufficient fund in wallet ID: ' + ledgerEntry.walletId
                    });
                  }
                }
              })
            );
          }
        } else if (transaction.debitFromWalletId) { // debit
          if (ledgers.length > 2) {
            /* delete others except first 2 */
            const remaining = ledgers.slice(2);
            await Promise.all(
              remaining.map(async (ledgerEntry) => {
                if (ledgerEntry.creditDebit === 'dr') {
                  await walletRepository
                    .createQueryBuilder()
                    .update()
                    .set({ currentBalance: () => `currentBalance + ${ledgerEntry.amount}` })
                    .where('id = :walletId', { walletId: ledgerEntry.walletId })
                    .execute();
                }
              })
            );
          }
        }
      }

      await runner.commitTransaction();

      return true;

    } catch (error) {
      this.logger.error(
        { transaction },
        `Error encountered while processing transaction dedupliction: Error: ${error.message}`,
        'Queue Service - Deduplication'
      );
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
    } finally {
      await runner.release();
    }

    return false;
  }

  async runDailyAccountingChecks(params) {
    /* FOR INSTAPAY TRANSACTIONS */
    // first day of transactions is Feb 20, 2025
    /**
     * 1. check the last day this function was run
     * 2. if none exists, run the function using Feb 20, 2025 as the date,
     * 3. if exists, get the next from the last run date and use that as the date
     * 4. get all transactions from this date with aggregator id = 2 and status = 1
     * 5. if aggregator reference number is present, check it from instapay transaction logs 
     * 6. if present in instapay transaction logs, check if the transaction id in instapay transaction logs is the same as the ID of the transaction in transaction details
     * 7. if not the same, this is a duplicate transaction in transaction details, delete the transaction in transaction details, delete the header data, delete the ledger entries, but save the transaction data in the deleted transactions table
     * 8. compute the total transaction amount and total transaction fee for all deleted transactions
     * 9. save the run date, total transaction amount and total transaction fee in the instapay transaction checks table
     */
    let run_date_start = new Date('2025-02-20 00:00:00');
    let run_date_end = new Date('2025-02-20 23:59:59');

    const transactionHeaderRepository = this.dataSource.getRepository(TransactionHeader);
    const transactionRepository = this.dataSource.getRepository(TransactionDetails);
    const deletedTransactionsRepository = this.dataSource.getRepository(DeletedTransactions);
    const transactionChecksRepository = this.dataSource.getRepository(InstapayTransactionChecks);
    const instapayTransactionLogs = this.dataSource.getRepository(InstaPayTransactionLogs);
    const ledgerRepository = this.dataSource.getRepository(Ledger);

    let latest = await transactionChecksRepository.findOne({
      select: {
        runDate: true
      },
      where: {
        runDate: LessThanOrEqual(new Date()),
      },
      order: {
        runDate: 'DESC',
      },
    });

    if (latest?.runDate) {
      const yesterday = moment().subtract(1, 'day').startOf('day').toDate();
      if (moment(latest.runDate).isSame(yesterday, 'day')) {
        this.logger.debug(
          { latest_date: latest.runDate },
          'Daily accounting checks done for all past days.',
          'Queue Service - Transaction Service'
        );
        return 0;
      } else {
        run_date_start = new Date(moment(latest.runDate).add(1, 'day').startOf('day').toDate());
        run_date_end = new Date(moment(latest.runDate).add(1, 'day').endOf('day').toDate());
        this.logger.debug(
          { run_date_start, run_date_end },
          'Daily accounting checks commencing.',
          'Queue Service - Transaction Service'
        );
      }
    }

    const chunkSize = 500;
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      const transactions = await transactionRepository.find({
        where: {
          status: 1,
          dateTimeStatusUpdated: Between(run_date_start, run_date_end),
          aggregatorId: 2
        },
        skip: offset,
        take: chunkSize,
      });

      const limit = promiseLimit(10); // use concurrency limit of 10
      await Promise.all(transactions.map(transaction => limit(() => this.processTransaction(transaction))));

      offset += chunkSize;
      hasMore = transactions.length === chunkSize;
    }

    // compute the total transaction amount and total transaction fee for all deleted transactions
    const totalTransactionAmount = await deletedTransactionsRepository
      .createQueryBuilder('d')
      .select([
        'SUM(CAST(d.transactionAmount AS BIGINT)) AS totalTransactionAmount',
        'SUM(CAST(d.transactionFee AS BIGINT)) AS totalTransactionFee',
      ])
      .where('d.dateTimeStatusUpdated >= :startDate', { startDate: run_date_start })
      .andWhere('d.dateTimeStatusUpdated <= :endDate', { endDate: run_date_end })
      .getRawOne();

    const transactionDetails = await transactionRepository
      .createQueryBuilder('t')
      .select([
        'SUM(CAST(t.transactionAmount AS BIGINT)) AS totalTransactionAmount',
        'SUM(CAST(t.transactionFee AS BIGINT)) AS totalTransactionFee',
      ])
      .where('t.dateTimeStatusUpdated >= :startDate', { startDate: run_date_start })
      .andWhere('t.dateTimeStatusUpdated <= :endDate', { endDate: run_date_end })
      .getRawOne();

    const ledgerEntries = await ledgerRepository
      .createQueryBuilder('l')
      .select([
        'SUM(CAST(l.amount AS BIGINT)) AS totalLedgerAmount',
        'SUM(CASE WHEN l.creditDebit = \'cr\' THEN CAST(l.amount AS BIGINT) ELSE CAST(0 AS BIGINT) END) AS totalCreditAmount',
        'SUM(CASE WHEN l.creditDebit = \'dr\' THEN CAST(l.amount AS BIGINT) ELSE CAST(0 AS BIGINT) END) AS totalDebitAmount',
      ])
      .where('l.dateTimeCreated >= :startDate', { startDate: run_date_start })
      .andWhere('l.dateTimeCreated <= :endDate', { endDate: run_date_end })
      .getRawOne();

    // save the run date, total transaction amount and total transaction fee in the instapay transaction checks table
    await transactionChecksRepository.insert({
      runDate: run_date_start,
      totalTransactionAmount: transactionDetails.totalTransactionAmount ?? 0,
      totalTransactionFee: transactionDetails.totalTransactionFee ?? 0,
      totalDeletedTransactionAmount: totalTransactionAmount.totalTransactionAmount ?? 0,
      totalDeletedTransactionFee: totalTransactionAmount.totalTransactionFee ?? 0,
      totalCreditAmount: ledgerEntries.totalCreditAmount ?? 0,
      totalDebitAmount: ledgerEntries.totalDebitAmount ?? 0,
      totalLedgerAmount: ledgerEntries.totalLedgerAmount ?? 0,
      dateTimeCreated: new Date(),
    });

    this.logger.debug(
      { date: run_date_start, totalAmountDeleted: totalTransactionAmount.totalTransactionAmount },
      'Daily accounting checks completed.',
      'Queue Service - Transaction Service'
    );

    return;
  }

  async runMonthlyAccountingCycle(params) {
    // run date is the last day of the month
    const run_date = params.date + ' 23:59:59';
    // get the first day of the month in date format
    const first_day = moment(run_date).startOf('month').format('YYYY-MM-DD 00:00:00');
    /**
     * 1. get all wallets
     * 2. get all credit and debit transactions for the month
     * 3. get all ledger entries for each transaction
     * 4. validate each transaction with the ledger entries
     * 5. compute the total balance of the wallet
     * 6. update the wallet balance if necessary
     * 7. create a record of the accounting cycle
     */
    const walletRepository = this.dataSource.getRepository(Wallet);
    const transactionRepository = this.dataSource.getRepository(TransactionDetails);
    const ledgerRepository = this.dataSource.getRepository(Ledger);
    const wallets = await walletRepository.find();
    await Promise.all(
      wallets.map(async wallet => {
        const walletBalance = await this.dataSource.getRepository(MonthlyWalletBalances)
          .createQueryBuilder('m')
          .select([
            'm.currentBalance as currentBalance'
          ])
          .where('m.walletId = :walletId', { walletId: wallet.id })
          .orderBy('m.date', 'DESC')
          .getRawOne();

        const beginningBalance = walletBalance ? walletBalance.currentBalance : 0;

        const credit_transactions = await transactionRepository
          .createQueryBuilder('t')
          .select([
            't.id as id',
            't.transactionAmount as transactionAmount',
            't.transactionFee as transactionFee',
            't.debitFromWalletId as debitFromWalletId',
            't.creditToWalletId as creditToWalletId',
            't.status as status',
            't.dateTimeCreated as dateTimeCreated'
          ])
          .where('t.creditToWalletId = :walletId', { walletId: wallet.id })
          .andWhere('t.status = :status', { status: 1 })
          .andWhere('t.dateTimeCreated >= :first_day', { first_day: first_day })
          .andWhere('t.dateTimeCreated <= :run_date', { run_date: run_date })
          .getRawMany();

        const debit_transactions = await transactionRepository
          .createQueryBuilder('t')
          .select([
            't.id as id',
            't.transactionAmount as transactionAmount',
            't.transactionFee as transactionFee',
            't.status as status',
            't.dateTimeCreated as dateTimeCreated'
          ])
          .where('t.debitFromWalletId = :walletId', { walletId: wallet.id })
          .andWhere('t.status = :status', { status: 1 })
          .andWhere('t.dateTimeCreated >= :first_day', { first_day: first_day })
          .andWhere('t.dateTimeCreated <= :run_date', { run_date: run_date })
          .getRawMany();

        await Promise.all(
          // iterate through credit transactions and verify if the ledger entries match
          credit_transactions.map(async transaction => {
            const ledger_entries = await ledgerRepository
              .createQueryBuilder('l')
              .select([
                'l.id as id',
                'l.amount as amount',
                'l.creditDebit as creditDebit',
                'l.dateTimeCreated as dateTimeCreated'
              ])
              .where('l.transactionId = :transactionId', { transactionId: transaction.id })
              .getRawMany();
            const ledger_balance = ledger_entries.reduce((acc, entry) => {
              if (entry.creditDebit === 'cr') {
                return acc + entry.amount;
              } else {
                return acc - entry.amount;
              }
            }, 0);
            if (transaction.debitFromWalletId) { // if debit from wallet id is not null, this is an internal transfer and ledger_balance should be zero
              if (ledger_balance !== 0) {
                this.logger.warn(
                  { transaction, ledger_entries },
                  'Ledger entries not balanced in this internal fund transfer.',
                  'Queue Service - Transaction Service'
                );
                this.dataSource.getRepository(AccountingFailedAuditLogs).insert({
                  walletId: wallet.id,
                  transactionId: transaction.id,
                  totalAmount: transaction.transactionAmount,
                  ledgerTotal: ledger_balance,
                  failPass: 'FAIL',
                  notes: 'Ledger entries not balanced in this internal fund transfer.',
                  dateTimeCreated: new Date()
                });
              }
            } else { // this is a credit transaction and ledger_balance should be equal to transaction amount less fee
              if (Math.round(ledger_balance) !== Math.round(transaction.transactionAmount - transaction.transactionFee)) {
                this.logger.warn(
                  { transaction, ledger_entries },
                  'Ledger entries not balanced in this credit transaction from external source.',
                  'Queue Service - Transaction Service'
                );
                this.dataSource.getRepository(AccountingFailedAuditLogs).insert({
                  walletId: wallet.id,
                  transactionId: transaction.id,
                  totalAmount: transaction.transactionAmount,
                  ledgerTotal: ledger_balance,
                  failPass: 'FAIL',
                  notes: 'Ledger entries not balanced in this credit transaction from external source.',
                  dateTimeCreated: new Date()
                });
              }
            }
          })
        );
        await Promise.all(
          debit_transactions.map(async transaction => {
            const ledger_entries = await ledgerRepository
              .createQueryBuilder('l')
              .select([
                'l.id as id',
                'l.amount as amount',
                'l.creditDebit as creditDebit',
                'l.dateTimeCreated as dateTimeCreated'
              ])
              .where('l.transactionId = :transactionId', { transactionId: transaction.id })
              .getRawMany();
            const ledger_balance = ledger_entries.reduce((acc, entry) => {
              if (entry.creditDebit === 'cr') {
                return acc + entry.amount;
              } else {
                return acc - entry.amount;
              }
            }, 0);
            if (transaction.creditToWalletId) { // if credit to wallet id is not null, this is an internal transfer and ledger_balance should be zero
              if (ledger_balance !== 0) {
                this.logger.warn(
                  { transaction, ledger_entries },
                  'Ledger entries not balanced in this internal fund transfer.',
                  'Queue Service - Transaction Service'
                );
                this.dataSource.getRepository(AccountingFailedAuditLogs).insert({
                  walletId: wallet.id,
                  transactionId: transaction.id,
                  totalAmount: transaction.transactionAmount,
                  ledgerTotal: ledger_balance,
                  failPass: 'FAIL',
                  notes: 'Ledger entries not balanced in this internal fund transfer.',
                  dateTimeCreated: new Date()
                });
              }
            } else { // this is a debit transaction and ledger_balance should be equal to transaction amount
              if (Math.abs(Math.round(ledger_balance)) !== Math.round(transaction.transactionAmount)) {
                this.logger.warn(
                  { transaction, ledger_entries },
                  'Ledger entries not balanced in this debit transaction.',
                  'Queue Service - Transaction Service'
                );
                this.dataSource.getRepository(AccountingFailedAuditLogs).insert({
                  walletId: wallet.id,
                  transactionId: transaction.id,
                  totalAmount: transaction.transactionAmount,
                  ledgerTotal: ledger_balance,
                  failPass: 'FAIL',
                  notes: 'Ledger entries not balanced in this debit transaction.',
                  dateTimeCreated: new Date()
                });
              }
            }
          })
        );

        // get the total balance of the wallet by summing up all the transactions ledger entries for the month
        const ledger_entries = await transactionRepository
          .createQueryBuilder('t')
          .innerJoin('t.ledgers', 'l')
          .select([
            't.id as id',
            'l.amount as amount',
            'l.creditDebit as creditDebit',
            'l.dateTimeCreated as dateTimeCreated'
          ])
          .where(
            new Brackets(qb => {
              qb.where('t.creditToWalletId = :walletId', { walletId: wallet.id })
                .orWhere('t.debitFromWalletId = :walletId', { walletId: wallet.id });
            })
          )
          .andWhere('t.status = :status', { status: 1 })
          .andWhere('t.dateTimeCreated >= :first_day', { first_day: first_day })
          .andWhere('t.dateTimeCreated <= :run_date', { run_date: run_date })
          .getRawMany();

        const wallet_balance = ledger_entries.reduce((acc, entry) => {
          if (entry.creditDebit === 'cr') {
            return acc + entry.amount;
          } else {
            return acc - entry.amount;
          }
        }, Number(beginningBalance));

        if (Math.round(wallet_balance) !== Math.round(wallet.currentBalance)) {
          this.logger.warn(
            { wallet, ledger_entries },
            'Wallet current balance does not match the computed balance. Adjusting the wallet current balance to the computed balance.',
            'Queue Service - Transaction Service'
          );
          // walletRepository.update({ id: wallet.id }, { currentBalance: wallet_balance });
          this.dataSource.getRepository(MonthlyWalletBalances).insert({
            walletId: wallet.id,
            date: new Date(run_date),
            currentBalance: Math.round(wallet_balance),
            dateTimeCreated: new Date()
          });
        }
      })
    );
  }

  async updateRunningBalance(params) {
    this.logger.debug(
      { params },
      'Update running balance of a wallet.',
      'Queue Service - Transaction Service'
    );
    try {
      await this.dataSource.getRepository(RunningBalance)
        .insert(
          {
            transactionId: params.transactionDetailsId,
            walletId: params.walletId,
            amount: params.amount,
            ending: params.currentBalance
          }
        );
    } catch (error) {
      this.logger.error(
        { error, params },
        'Error updating running balance.',
        'Queue Service - Transaction Service'
      );
    }
    this.logger.debug(
      { params },
      'Running balance updated.',
      'Queue Service - Transaction Service'
    );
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
      'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
    );

    /*
    1. fetch the details of the uploaded file
    2. fetch the excel file from aws bucket
    3. parse the contents of the file
    4. iterate through the contents making transactions each time
    */

    const merchantDetails = await this.dataSource.getRepository(Merchant)
      .findOne({
        where: {
          id: bd.merchantId
        },
        select: {
          merchantCode: true
        }
      })

    let validations = [];

    const fileName = bd.fileName;
    const dateTimeUploaded = new Date(bd.dateTimeUploaded);
    const dateUploaded = formatDateYmd(dateTimeUploaded);

    const fileNameParts = fileName.split('-', 3);
    const passed_code = fileNameParts[0].toLowerCase() === merchantDetails.merchantCode.toLowerCase();
    const passed_default = fileNameParts[1].toLowerCase() === 'disbursement';
    const passed_date = fileNameParts[2].slice(0,8) === dateUploaded;
    const series = fileNameParts[2].slice(7,9);
    const dateFormatOk = isValidYYYYMMDD(fileNameParts[2].slice(0,8));

    if (!passed_code || !passed_default || !dateFormatOk) {
      this.logger.debug(
        { fileName },
        'Wallet disbursement processing encountered an error. Filename validation failed.',
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      validations.push('Filename validation failed.');
    }

    const file = await parseExcelFromURL(bd.fileUrl);
    
    if (
      !file ||
      !file['WalletTransfers'] ||
      !Array.isArray(file['WalletTransfers'])
    ) {
      console.log('No wallet transfers...');
      this.logger.debug(
        { file },
        'Wallet disbursement processing encountered an error. File not found or file is empty.',
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      validations.push('File not found or file is empty. Please check the sheet name and ensure it says "WalletTransfers".');
    } else {
      /* check first row if any of the headers is undefined */
      const firstRow = file['WalletTransfers'][0];
      if (
        !('AccountNumber' in firstRow) ||
        !('Currency' in firstRow) ||
        !('Amount' in firstRow) ||
        !('Purpose' in firstRow)
      ) {
        this.logger.debug(
          { firstRow },
          'Wallet disbursement processing encountered an error. File headers appear to be missing, invalid, or undefined.',
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        validations.push('File headers appear to be missing, invalid, or undefined.');
      }
    }

    const sender = await getPersonsTransactionalDetails(this.dataSource.manager, bd.accountNumber);
    if (!sender) {
      this.logger.debug(
        { bd },
        'Sender account is invalid or non-existent.',
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      validations.push('Sender account is invalid or non-existent.');
    }

    const transactionCode = await this.dataSource.getRepository(TransactionCode).findOne({
      where: {
        transactionCode: 'TRX412020'
      },
      select: {
        id: true,
        aggregatorId: true,
        transactionCode: true
      }
    });

    if (!transactionCode) {
      this.logger.debug(
        { ...bd },
        `Transaction Code is invalid.`,
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      validations.push('Transaction Code is invalid.');
    }

    let transactionHeaderRepo = await this.dataSource.getRepository(TransactionHeader);
    let batchReferenceNumber = uuid();
    let header_id;


    const headerInsert = await this.dataSource.query(
      `INSERT INTO TransactionHeader 
          (BatchReferenceNumber, TransactionCodeID, TenderID, ApplicationID, TransactionDate, CreatedByUserID, Remarks, DateTimeCreated) 
          OUTPUT INSERTED."ID"
          VALUES (@0, @1, @2, @3, @4, @5, @6, @7)`,
      [
        batchReferenceNumber,
        transactionCode.id,
        1,
        bd.applicationId,
        new Date(),
        sender.userId,
        `Wallet Bulk disbursement transaction batch identifier: ${batchReferenceNumber}`,
        new Date()
      ]
    );
    header_id = headerInsert[0]?.ID;
    /*
    await transactionHeaderRepo.insert({
      batchReferenceNumber: batchReferenceNumber,
      transactionCodeId: transactionCode.id,
      tenderId: 1,
      applicationId: bd.applicationId,
      transactionDate: new Date(),
      createdByUserId: sender.userId,
      remarks: `Wallet Bulk disbursement transaction batch identifier: ${batchReferenceNumber}`,
      dateTimeCreated: new Date()
    }).then(result => {
      header_id = result.raw[0].ID;
    });
    */
    let responses = [];
    let setFail = true;

    // check if the total amount, by adding all the amount rows in the file including the transaction fee from getTransactionFee function per item, is greater than the wallet balance
    const senderWallet = await this.dataSource.getRepository(Wallet).findOne({
      where: { accountNumber: sender.accountNumber },
      select: {
        id: true,
        currentBalance: true
      }
    });

    let totalAmount = 0;
    if (file['WalletTransfers']) {
      const dataSourceManager = this.dataSource.manager;
      const amountsWithFees = await Promise.all(
        file['WalletTransfers'].map(async (item, index) => {
          const row = index + 1;
          // check first if all required column values are present
          if (
            isEmpty(item.AccountNumber) ||
            isEmpty(item.Amount) ||
            isEmpty(item.Currency) ||
            isEmpty(item.Purpose)
          ) {
            this.logger.debug(
              { ...item },
              `A required value is empty or invalid in row #${row}.`,
              'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
            );
            validations.push(`A required value is empty or invalid in row #${row}.`);
            return 0;
          }
          // check amount is a number and greater than zero
          const validAmount = ctypeDigitsExtended(item.Amount);
          let amount = parseFloat(item.Amount) * 100;
          if (!validAmount || amount <= 0) {
            this.logger.debug(
              { amount },
              'Amount appears to be invalid.',
              'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
            );
            validations.push(`The value '${item.Amount}' for Amount appears to be invalid.`);
            return 0;
          }
          if (amount >= Number.MAX_SAFE_INTEGER) {
            this.logger.debug(
              { amount },
              'Amount exceeds maximum integer limit',
              'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
            );
            const amountValue = moneyFormatter(item.Amount, 2, item.Currency);
            validations.push(`The amount of '${amountValue}' exceeds the maximum value for Amount Column.`);
            return 0;
          } else {
            const transactionFee = await getTransactionFee(dataSourceManager, {
              amount: amount,
              institutionId: InstitutionsList.TRAXION_TRANSFER,
              transactionCodeId: Number(transactionCode.id),
              transactionCode: transactionCode.transactionCode,
              applicationId: bd.applicationId,
              userId: sender.userId,
              merchantId: bd.merchantId || null
            });
            return Number(transactionFee.totalAmount);
          }
        })
      );
      totalAmount = amountsWithFees.reduce((acc, val) => Number(acc) + Number(val), 0);
    }
    const senderBalance = senderWallet?.currentBalance || 0;

    if (totalAmount > senderBalance) {
      this.logger.debug(
        { totalAmount, currentBalance: senderWallet?.currentBalance },
        'Wallet disbursement processing encountered an error. Total amount exceeds wallet balance.',
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      const formattedTotalAmount = moneyFormatter(totalAmount / 100);
      const formattedSenderBalance = moneyFormatter(senderBalance / 100);
      validations.push(`Total amount '${formattedTotalAmount}' exceeds sender wallet balance '${formattedSenderBalance}'.`);
    } else {
      this.logger.debug(
        { totalAmount, currentBalance: senderBalance },
        'Wallet disbursement processing total amount is within the wallet balance.',
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
    }

    if (validations.length === 0) {
      setFail = false;
      responses = await Promise.all(
        file['WalletTransfers'].map(async (item, index) => {
          let num = index + 1;
          this.logger.debug(
            { item },
            `Wallet bulk disbursement processing of row #${num}.`,
            'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
          );
          const { done, message, amount, fee } = await this.processSingleWalletFundTransfer(num, item, bd, sender, transactionCode, header_id);
          if (!done) {
            this.logger.debug(
              { item },
              `Wallet bulk disbursement processing of row #${num} encountered an error. See previous messages.`,
              'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
            );
            // save a failed entry in the BulkDisbursementItems table
            await this.dataSource.getRepository(BulkDisbursementItems).insert({
              transactionReferenceNumber: '-',
              bulkDisbursementId: bd.id,
              receivingBankIdentifierCode: TPAY_BIC,
              recipientAccountNumber: '' + item.AccountNumber,
              recipientAccountName: item.AccountName ?? '-',
              senderAccountNumber: '' + bd.accountNumber,
              currency: item.Currency,
              amount: amount,
              purpose: item.Purpose,
              status: -1,
              remarks: message,
              dateTimeCreated: new Date()
            });
          }
          return {
            message,
            amount,
            fee
          };
        })
      );
    }

    const summary = responses.reduce(
      (acc, res) => {
        acc.count += 1;
        acc.totalAmount += res.amount || 0;
        acc.totalFee += res.fee || 0;
        if (res.message) {
          acc.messages.push(res.message);
        }
        return acc;
      },
      {
        count: 0,
        totalAmount: 0,
        totalFee: 0,
        messages: validations as string[],
      }
    );

    summary.messages.push(`Wallet bulk disbursement processing completed for ${batchReferenceNumber}.`);

    await this.dataSource.getRepository(BulkDisbursement).update(
      { id: bd.id },
      {
        status: setFail ? -1 : 1,
        dateTimeProcessed: new Date(),
        totalAmount: summary.totalAmount,
        totalCount: summary.count,
        totalFee: summary.totalFee,
        disbursementReferenceNumber: batchReferenceNumber,
        remarks: summary.messages.join('<br/>')
      }
    );

    let notification_id;
    const notificationInsert = await this.dataSource.query(
      `INSERT INTO Notifications 
      (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
      OUTPUT INSERTED."ID"
      VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
      [
        bd.applicationId,
        sender.personCode.toLowerCase(),
        'success',
        'Bulk Disbursement Notification',
        `Wallet bulk disbursement processing completed for ${batchReferenceNumber}.`,
        null,
        JSON.stringify({
          transaction: "Bulk Disbursement Processing",
          requestId: bd.id,
          accountNumber: bd.accountNumber,
          fileUrl: bd.fileUrl,
        }),
        false,
        new Date()
      ]
    );
    notification_id = notificationInsert[0]?.ID;
    const jobId = `${notification_id}:${microtime.now()}`;
    await this.notificationQueue.add(SEND_PRIVATE_NOTIFICATION_TO_QUEUE, {
      notificationId: notification_id
    }, {
      jobId: jobId,
      priority: 10,
      removeOnComplete: true
    });
  }

  async processInterbankDisbursements(bd: BulkDisbursement) {
    this.logger.debug(
      { ...bd },
      'Interbank disbursement processing commences.',
      'Queue Service - Transaction Service'
    );
    /*
    1. fetch the details of the uploaded file
    2. fetch the excel file from aws bucket
    3. parse the contents of the file
    4. iterate through the contents making transactions each time
    */
    const file = await parseExcelFromURL(bd.fileUrl);
    let validations = [];
    if (
      !file ||
      !file['InterbankTransfers'] ||
      !Array.isArray(file['InterbankTransfers']) ||
      file['InterbankTransfers'].length === 0
    ) {
      this.logger.debug(
        { file },
        'Wallet disbursement processing encountered an error. File not found or file is empty.',
        'Queue Service - Transaction Service (Interbank Bulk Disbursement)'
      );
      validations.push('File not found or file is empty. Please check the sheet name and ensure it says "InterbankTransfers".');
    } else {
      /* check first row if any of the headers is undefined */
      const firstRow = file['InterbankTransfers'][0];
      if (firstRow.BankIdentifierCode === undefined ||
        firstRow.RecipientAccountNumber === undefined ||
        firstRow.RecipientAccountName === undefined ||
        firstRow.Currency === undefined ||
        firstRow.Amount === undefined ||
        firstRow.Purpose === undefined
      ) {
        this.logger.debug(
          { firstRow },
          'Wallet disbursement processing encountered an error. File headers appear to be missing, invalid, or undefined.',
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        validations.push('File headers appear to be missing, invalid, or undefined.');
      }
    }

    const sender = await getPersonsTransactionalDetails(this.dataSource.manager, bd.accountNumber);
    if (!sender) {
      this.logger.debug(
        { bd },
        'Sender account is invalid or non-existent.',
        'Queue Service - Transaction Service (Interbank Bulk Disbursement)'
      );
      validations.push('Sender account is invalid or non-existent.');
    }

    const transactionCode = await this.dataSource.getRepository(TransactionCode).findOne({
      where: {
        transactionCode: 'ITP302030'
      },
      select: {
        id: true,
        aggregatorId: true,
        transactionCode: true
      }
    });

    if (!transactionCode) {
      this.logger.debug(
        { ...bd },
        `Transaction Code is invalid.`,
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      validations.push('Transaction Code is invalid.');
    }
    //console.log(transactionCode);

    let transactionHeaderRepo = await this.dataSource.getRepository(TransactionHeader);
    let batchReferenceNumber = uuid();
    let header_id;
    const headerInsert = await this.dataSource.query(
      `INSERT INTO TransactionHeader 
          (BatchReferenceNumber, TransactionCodeID, TenderID, ApplicationID, TransactionDate, CreatedByUserID, Remarks, DateTimeCreated) 
          OUTPUT INSERTED."ID"
          VALUES (@0, @1, @2, @3, @4, @5, @6, @7)`,
      [
        batchReferenceNumber,
        transactionCode.id,
        1,
        bd.applicationId,
        new Date(),
        sender.userId,
        `Interbank bulk disbursement transaction batch identifier: ${batchReferenceNumber}`,
        new Date()
      ]
    );
    header_id = headerInsert[0]?.ID;
    /*
    await transactionHeaderRepo.insert({
      batchReferenceNumber: batchReferenceNumber,
      transactionCodeId: transactionCode.id,
      tenderId: 1,
      applicationId: bd.applicationId,
      transactionDate: new Date(),
      createdByUserId: sender.userId,
      remarks: `Interbank bulk disbursement transaction batch identifier: ${batchReferenceNumber}`,
      dateTimeCreated: new Date()
    }).then(result => {
      header_id = result.raw[0].ID;
    });
    */
    const senderWallet = await this.dataSource.getRepository(Wallet).findOne({
      where: { accountNumber: sender.accountNumber },
      select: {
        id: true,
        currentBalance: true
      }
    });
    const dataSourceManager = this.dataSource.manager;
    const amountsWithFees = await Promise.all(
      file['InterbankTransfers'].map(async (item) => {
        let amount = parseFloat(item.Amount) * 100;
        const transactionFee = await getTransactionFee(dataSourceManager, {
          amount: amount,
          institutionId: InstitutionsList.TRAXION_TRANSFER,
          transactionCodeId: Number(transactionCode.id),
          transactionCode: transactionCode.transactionCode,
          applicationId: bd.applicationId,
          userId: sender.userId,
          merchantId: bd.merchantId || null
        });
        return Number(transactionFee.totalAmount);
      })
    );
    const totalAmount = amountsWithFees.reduce((acc, val) => Number(acc) + Number(val), 0);
    const senderBalance = senderWallet?.currentBalance || 0;

    if (totalAmount > senderBalance) {
      this.logger.debug(
        { totalAmount, currentBalance: senderWallet?.currentBalance },
        'Interbank bulk disbursement processing encountered an error. Total amount exceeds wallet balance.',
        'Queue Service - Transaction Service (Interbank Bulk Disbursement)'
      );
      const formattedTotalAmount = moneyFormatter(totalAmount / 100);
      const formattedSenderBalance = moneyFormatter(senderBalance / 100);
      validations.push(`Total amount '${formattedTotalAmount}' exceeds sender wallet balance '${formattedSenderBalance}'.`);
    } else {
      this.logger.debug(
        { totalAmount, currentBalance: senderBalance },
        'Interbank bulk disbursement processing total amount is within the wallet balance.',
        'Queue Service - Transaction Service (Interbank Bulk Disbursement)'
      );
    }

    let responses = [];
    let setFail = true;

    if (validations.length === 0) {
      setFail = false;
      responses = await Promise.all(
        file['InterbankTransfers'].map(async (item, index) => {
          let num = index + 1;
          //console.log(`Index: ${num}, AccountNumber: ${item.AccountNumber}, Currency: ${item.Currency}, Amount: ${item.Amount}, Purpose: ${item.Purpose}`);
          this.logger.debug(
            { item },
            `Wallet bulk disbursement processing of row #${num}.`,
            'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
          );
          const { done, message, amount, fee } = await this.processSingleInterbankFundTransfer(num, item, bd, sender, transactionCode, header_id);
          if (!done) {
            //console.log(`Wallet bulk disbursement processing of row #${num} encountered an error. See previous messages.`);
            this.logger.debug(
              { item },
              `Wallet bulk disbursement processing of row #${num} encountered an error. See previous messages.`,
              'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
            );
            // save a failed entry in the BulkDisbursementItems table
            await this.dataSource.getRepository(BulkDisbursementItems).insert({
              bulkDisbursementId: bd.id,
              receivingBankIdentifierCode: TPAY_BIC,
              recipientAccountNumber: item.AccountNumber,
              recipientAccountName: item.AccountName ?? '-',
              senderAccountNumber: bd.accountNumber,
              currency: item.Currency,
              amount: parseFloat(item.Amount) * 100,
              purpose: item.Purpose,
              status: -1,
              remarks: message,
              dateTimeCreated: new Date()
            });
          }
          return {
            message,
            amount,
            fee
          };
        })
      );
    }

    const summary = responses.reduce(
      (acc, res) => {
        acc.count += 1;
        acc.totalAmount += res.amount || 0;
        acc.totalFee += res.fee || 0;
        if (res.message) {
          acc.messages.push(res.message);
        }
        return acc;
      },
      {
        count: 0,
        totalAmount: 0,
        totalFee: 0,
        messages: validations as string[],
      }
    );

    summary.messages.push(`Interbank bulk disbursement processing completed for ${batchReferenceNumber}.`);

    this.dataSource.getRepository(BulkDisbursement).update(
      { id: bd.id },
      {
        status: setFail ? -1 : 1,
        dateTimeProcessed: new Date(),
        totalAmount: summary.totalAmount,
        totalCount: summary.messages.length - 1,
        totalFee: summary.totalFee,
        disbursementReferenceNumber: batchReferenceNumber,
        remarks: summary.messages.join('<br/>')
      }
    );

    let notification_id;
    const notificationInsert = await this.dataSource.query(
      `INSERT INTO Notifications 
      (ApplicationID, PersonCode, Type, Title, Notification, Attachment, Data, IsRead, DateTimeCreated) 
      OUTPUT INSERTED."ID"
      VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8)`,
      [
        bd.applicationId,
        sender.personCode.toLowerCase(),
        'success',
        'Bulk Disbursement Notification',
        `Interbank bulk disbursement processing completed for ${batchReferenceNumber}.`,
        null,
        JSON.stringify({
          transaction: "Bulk Disbursement Processing",
          requestId: bd.id,
          accountNumber: bd.accountNumber,
          fileUrl: bd.fileUrl,
        }),
        false,
        new Date()
      ]
    );
    notification_id = notificationInsert[0]?.ID;
    const jobId = `${notification_id}:${microtime.now()}`;
    await this.notificationQueue.add(SEND_PRIVATE_NOTIFICATION_TO_QUEUE, {
      notificationId: notification_id
    }, {
      jobId: jobId,
      priority: 10,
      removeOnComplete: true
    });
  }

  async processSingleInterbankFundTransfer(row_number, row_item, bd_object, sender_account, transaction_code, header_id): Promise<any> {
    /*
    ITP302030		Interbank Fund Transfer		TraxionPay fund transfer from wallet to other banks
    row_item BankIdentifierCode, RecipientAccountNumber, RecipientAccountName, Currency, Amount, Purpose
    */
    let i, transactionFee;
    let recipient_account_bank = row_item.BankIdentifierCode;
    let recipient_account_number = "" + row_item.RecipientAccountNumber;
    let recipient_account_name = "" + row_item.RecipientAccountName;
    let amount = parseFloat(row_item.Amount) * 100;

    /* max credit check - transaction amount cannot be greater than max credit limit */

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    try {
      let walletRepository = runner.manager.getRepository(Wallet);
      let transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);
      let transactionDate = new Date();

      transactionFee = await getTransactionFee(runner.manager, {
        amount: amount,
        institutionId: InstitutionsList.TRAXION_TRANSFER,
        transactionCodeId: Number(transaction_code.id),
        transactionCode: transaction_code.transactionCode,
        applicationId: bd_object.applicationId,
        userId: sender_account.userId,
        merchantId: bd_object.merchantId || null
      }); /* amount, feeAmount, totalAmount */

      this.logger.debug(
        { ...row_item, ...transactionFee },
        `Transaction fee computation on row # ${row_number}.`,
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );

      let totalAmount = Number(transactionFee.totalAmount);
      let feeAmount = Number(transactionFee.feeAmount);
      let creditAmount = Number(transactionFee.amount);

      if (totalAmount < 0 || feeAmount < 0 || creditAmount < 0) {
        this.logger.debug(
          { ...row_item },
          `An amount is invalid (negative value) after transaction fee computation on row # ${row_number}: ${recipient_account_number}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `An amount is invalid (negative value) after transaction fee computation on row # ${row_number}: ${recipient_account_number}.`,
        };
      }

      if (creditAmount > totalAmount) {
        this.logger.debug(
          { ...row_item },
          `Amount to be credited cannot be more than the total transaction amount on row # ${row_number}: ${recipient_account_number}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Amount to be credited cannot be more than the total transaction amount on row # ${row_number}: ${recipient_account_number}.`,
        };
      }

      if (!SUPPORTED_CURRENCIES.includes(row_item.Currency)) {
        this.logger.debug(
          { ...row_item },
          `Provided currency is currently not supported on row # ${row_number}: ${recipient_account_number}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Provided currency is currently not supported on row # ${row_number}: ${recipient_account_number}.`,
        };
      }

      const usedInstitution = await this.dataSource.getRepository(Institution)
        .createQueryBuilder('i')
        .select([
          "i.id as id",
          "i.bic as bic",
          "i.institutionCode as code",
          "i.name as name"
        ])
        .where('i.bic = :bic', { bic: recipient_account_bank })
        .getRawOne();

      if (!usedInstitution) {
        this.logger.debug(
          { ...row_item },
          `Provided bank identifier is invalid on row # ${row_number}: ${recipient_account_number}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Provided bank identifier is invalid on row # ${row_number}: ${recipient_account_number}.`,
        };
      }

      let debitFromWallet = await walletRepository.findOneBy({ id: sender_account.walletId });

      // check if sender has enough balance
      let availableBalance = await this.getAvailableBalance(runner.manager, debitFromWallet);
      if (availableBalance < totalAmount) {
        this.logger.debug(
          { row_item },
          `Sender account does not have enough balance to proceed with the transaction on row # ${row_number}: : ${recipient_account_number}. Available balance: ${availableBalance}`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Sender account does not have enough balance to proceed with the transaction on row # ${row_number}: : ${recipient_account_number}. Available balance: ${availableBalance}`,
        };
      }

      const checkerData = { type: null };
      if (await this.walletLimitReached(runner.manager, debitFromWallet, totalAmount, checkerData)) {
        this.logger.debug(
          { row_item },
          `Sender account reached its wallet limit and cannot proceed with the transaction on row # ${row_number}: : ${recipient_account_number}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Sender account reached its wallet limit and cannot proceed with the transaction on row # ${row_number}: : ${recipient_account_number}.`,
        };
      }

      let date = moment().format('YYYYMMDD');
      let referenceNumber = await this.generateTransactionReferenceNumber(bd_object.applicationId);
      let seconds = microtime.now().toString().slice(-12); //referenceNumber.slice(-16);
      let integratorReferenceNumber = await this.generateMerchantReferenceNumber(bd_object.merchantId);
      let aggregatorReferenceNumber = date.toString() + TPAY_BIC + 'B01' + seconds;

      let transaction_details_id;
      const detailsInsert = await this.dataSource.query(
        `INSERT INTO TransactionDetails 
        (BatchReferenceID, TransactionReferenceNumber, InstitutionID, AggregatorID, IntegratorReferenceNumber, AggregatorReferenceNumber, TransactionAmount,
        DebitFromWalletID, TransactionFee, MessageToRecipient, Status, Remarks, RequestPayloadToAggregator, DateTimeCreated) 
        OUTPUT INSERTED."ID"
        VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8, @9, @10, @11, @12, @13)`,
        [
          header_id,
          referenceNumber,
          usedInstitution.id,
          transaction_code.aggregatorId,
          row_item.MerchantReferenceNumber || integratorReferenceNumber,
          aggregatorReferenceNumber,
          totalAmount,
          debitFromWallet.id,
          feeAmount,
          row_item.Purpose,
          0,
          `${recipient_account_number} ${recipient_account_name} ${referenceNumber}`,
          JSON.stringify(row_item),
          transactionDate
        ]
      );
      transaction_details_id = detailsInsert[0]?.ID;
      /*
      const transactionDetails = await transactionDetailsRepo.insert({
        batchReferenceId: header_id,
        transactionReferenceNumber: referenceNumber,
        institutionId: usedInstitution.id,
        aggregatorId: transaction_code.aggregatorId,
        integratorReferenceNumber: row_item.MerchantReferenceNumber || integratorReferenceNumber,
        aggregatorReferenceNumber: aggregatorReferenceNumber,
        transactionAmount: totalAmount, //transaction.amount.value,
        debitFromWalletId: debitFromWallet.id,
        transactionFee: feeAmount,
        messageToRecipient: row_item.Purpose,
        status: 0,
        remarks: `${recipient_account_number} ${recipient_account_name} ${referenceNumber}`,
        requestPayloadToAggregator: JSON.stringify(row_item),
        dateTimeCreated: transactionDate
      }).then(result => {
        transaction_details_id = result.raw[0].ID;
      });
      */

      let url = this.INSTAPAY_URL + 'credit-transfer';

      let data: {} = {
        is_api: true,
        bic: usedInstitution.bic,
        ref_no: aggregatorReferenceNumber,
        source: {
          amount: Number(creditAmount / 100), // amount - fee
          account_number: debitFromWallet.accountNumber
            .toString()
            .replace(/ /g, ''),
          name: sender_account.fullName.replace(/[^a-zA-Z ]/g, ''),
        },
        beneficiary: {
          account_number: recipient_account_number.toString().replace(/ /g, ''),
          name: recipient_account_name.replace(/[^a-zA-Z ]/g, ''),
          purpose: row_item.Purpose || 'Fund Transfer',
        },
      };

      let responseData;

      const api_response = await firstValueFrom(
        this.httpService.post(url, JSON.stringify(data), {
          headers: {
            Authorization: getInstaPayAuthToken(),
            'content-type': 'application/json',
          },
        }),
      );

      responseData = api_response.data;
      this.logger.debug(
        { responseData },
        'InstaPay API response',
        'InstaPay Service'
      );

      /* save details to bulk disbursement items */
      await runner.manager.getRepository(BulkDisbursementItems).insert({
        bulkDisbursementId: bd_object.id,
        receivingBankIdentifierCode: usedInstitution.bic,
        recipientAccountNumber: recipient_account_number,
        recipientAccountName: recipient_account_name,
        senderAccountNumber: debitFromWallet.accountNumber,
        currency: row_item.Currency,
        amount: amount,
        purpose: row_item.Purpose,
        transactionReferenceNumber: row_item.MerchantReferenceNumber || referenceNumber,
        transactionFee: feeAmount,
        status: 0,
        remarks: 'Amount of ' + creditAmount + ' to be credited to wallet ' + recipient_account_number,
        dateTimeCreated: transactionDate
      });

      await runner.commitTransaction();

      this.logger.debug(
        { row_item },
        `Disbursement transaction processed succesfully on row # ${row_number}: ${recipient_account_number}.`,
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      return {
        done: true,
        amount: creditAmount,
        fee: feeAmount,
        message: `Disbursement transaction processed succesfully on row # ${row_number}: ${recipient_account_number}.`,
      };

    } catch (error) {
      console.log('Queue Service - processSingleInterbankFundTransfer', {
        row_number, row_item, bd_object, sender_account, transaction_code, header_id
      }, error)
      this.logger.debug(
        { row_item },
        `Error encountered while processing fund transfer transaction on row # ${row_number}: ${recipient_account_number}. Error: ${error.message}`,
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      //console.log(error);
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      return {
        done: false,
        amount: 0,
        fee: 0,
        message: `Error encountered while processing fund transfer transaction on row # ${row_number}: ${recipient_account_number}. Error: ${error.message}`,
      };
    } finally {
      await runner.release();
    }
  }

  async processSingleWalletFundTransfer(row_number, row_item, bd_object, sender_account, transaction_code, header_id): Promise<any> {
    /*
    TRX412020		TraxionPay Bulk Disbursement		Mother wallet to child wallet fund transfer
    */
    let i, recipientAccount, transactionFee;
    let recipient_account = "" + row_item.AccountNumber;
    let merchantReferenceNumber = row_item.MerchantReferenceNumber;
    let amount = parseFloat(row_item.Amount) * 100;

    /* max credit check - transaction amount cannot be greater than max credit limit */
    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    try {
      let walletRepository = runner.manager.getRepository(Wallet);
      let transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);

      if (amount >= Number.MAX_SAFE_INTEGER) {
        this.logger.debug(
          { ...row_item },
          `An amount is invalid on row # ${row_number}: ${row_item.Amount}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `An amount is invalid on row # ${row_number}: ${row_item.Amount}.`
        };
      }

      if (isValidPurpose(row_item.Purpose) === false) {
        this.logger.debug(
          { ...row_item },
          `The assigned purpose appears to be invalid on row # ${row_number}: ${row_item.Purpose}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `The assigned purpose appears to be invalid on row # ${row_number}: ${row_item.Purpose}.`
        };
      }

      transactionFee = await getTransactionFee(runner.manager, {
        amount: amount,
        institutionId: InstitutionsList.TRAXION_TRANSFER,
        transactionCodeId: Number(transaction_code.id),
        transactionCode: transaction_code.transactionCode,
        applicationId: bd_object.applicationId,
        userId: sender_account.userId,
        merchantId: bd_object.merchantId || null
      }); /* amount, feeAmount, totalAmount */

      this.logger.debug(
        { ...row_item, ...transactionFee },
        `Transaction fee computation on row # ${row_number}.`,
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      //console.log(transactionFee);

      let totalAmount = Number(transactionFee.totalAmount);
      let feeAmount = Number(transactionFee.feeAmount);
      let creditAmount = Number(transactionFee.amount);

      if (totalAmount < 0 || feeAmount < 0 || creditAmount < 0) {
        this.logger.debug(
          { ...row_item },
          `An amount is invalid (negative value) after transaction fee computation on row # ${row_number}: ${row_item.Amount}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `An amount is invalid (negative value) after transaction fee computation on row # ${row_number}: ${row_item.Amount}.`
        };
      }

      if (creditAmount > totalAmount) {
        this.logger.debug(
          { ...row_item },
          `Amount to be credited cannot be more than the total transaction amount on row # ${row_number}: ${row_item.Amount}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Amount to be credited cannot be more than the total transaction amount on row # ${row_number}: ${row_item.Amount}.`
        };
      }

      if (!SUPPORTED_CURRENCIES.includes(row_item.Currency)) {
        this.logger.debug(
          { ...row_item },
          `Provided currency is currently not supported on row # ${row_number}: ${row_item.Currency}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Provided currency is currently not supported on row # ${row_number}: ${row_item.Currency}.`
        };
      }

      recipientAccount = await getPersonsTransactionalDetails(runner.manager, recipient_account);

      if (!recipientAccount) {
        this.logger.debug(
          { ...row_item },
          `Recipient account is invalid or non-existent on row # ${row_number}: ${recipient_account}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Recipient account is invalid or non-existent on row # ${row_number}: ${recipient_account}.`
        };
      }

      /* validate eKYC status */
      // console.log(recipientAccount);
      if (recipientAccount.kycStatus !== 3) {
        this.logger.debug(
          { ...row_item },
          `The recipient's eKYC is not verified on row # ${row_number}: ${recipient_account}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `The recipient's eKYC is not verified on row # ${row_number}: ${recipient_account}.`
        };
      }

      if (!recipientAccount.userActive) {
        this.logger.debug(
          { ...row_item },
          `The recipient's account is currently inactive on row # ${row_number}: ${recipient_account}.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `The recipient's account is currently inactive on row # ${row_number}: ${recipient_account}.`
        };
      }

      /* validate integrator reference number if present */
      if (merchantReferenceNumber) {
        if (await checkMerchantReferenceNumberTransactions(runner.manager, merchantReferenceNumber)) {
          this.logger.debug(
            { ...row_item },
            `The merchant reference number is already used on row # ${row_number}: ${merchantReferenceNumber}.`,
            'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
          );
          await runner.rollbackTransaction();
          return {
            done: false,
            amount: 0,
            fee: 0,
            message: `The merchant reference number is already used on row # ${row_number}: ${merchantReferenceNumber}.`
          };
        }
      }

      if (recipientAccount.walletId === sender_account.walletId) {
        this.logger.debug(
          { ...row_item },
          `Recipient and sender account are the same on row # ${row_number}: ${recipient_account}. Cannot transfer to the same wallet.`,
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Recipient and sender account are the same on row # ${row_number}: ${recipient_account}. Cannot transfer to the same wallet.`
        };
      }

      let creditToWallet = await walletRepository.findOneBy({ id: recipientAccount.walletId });
      let debitFromWallet = await walletRepository.findOneBy({ id: sender_account.walletId });

      // check if sender has enough balance
      let availableBalance = await this.getAvailableBalance(runner.manager, debitFromWallet);
      if (availableBalance < totalAmount) {
        this.logger.debug(
          { row_item, recipient_account },
          'Sender account does not have enough balance to proceed with the transaction.',
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        const available = await numberFormat(availableBalance / 100)
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Sender account does not have enough balance to proceed with the transaction on row # ${row_number}: ${recipient_account}. Available Balance: ${available}`
        };
      }

      const checkerData = { type: null };
      if (await this.walletLimitReached(runner.manager, debitFromWallet, totalAmount, checkerData)) {
        this.logger.debug(
          { row_item, recipient_account },
          'Sender account reached its wallet limit and cannot proceed with the transaction.',
          'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
        );
        await runner.rollbackTransaction();
        return {
          done: false,
          amount: 0,
          fee: 0,
          message: `Sender account reached its wallet limit and cannot proceed with the transaction on row # ${row_number}: ${recipient_account}`
        };
      }

      let integratorReferenceNumber = await this.generateMerchantReferenceNumber(bd_object.merchantId);
      let referenceNumber = await this.generateTransactionReferenceNumber(bd_object.applicationId);
      let aggregatorReferenceNumber = referenceNumber; // referenceNumber will be the same since this is traxionpay service
      const transactionDate = new Date();

      let transaction_details_id;
      const detailsInsert = await this.dataSource.query(
        `INSERT INTO TransactionDetails 
        (BatchReferenceID, TransactionReferenceNumber, InstitutionID, AggregatorID, IntegratorReferenceNumber, AggregatorReferenceNumber, TransactionAmount, CreditToWalletID,
        DebitFromWalletID, TransactionFee, MessageToRecipient, Status, Remarks, RequestPayloadToAggregator, DateTimeCreated, DateTimeStatusUpdated) 
        OUTPUT INSERTED."ID"
        VALUES (@0, @1, @2, @3, @4, @5, @6, @7, @8, @9, @10, @11, @12, @13, @14, @15)`,
        [
          header_id,
          referenceNumber,
          InstitutionsList.TRAXION_TRANSFER,
          transaction_code.aggregatorId,
          row_item.MerchantReferenceNumber || integratorReferenceNumber,
          aggregatorReferenceNumber,
          totalAmount,
          creditToWallet.id,
          debitFromWallet.id,
          feeAmount,
          row_item.Purpose,
          1,
          `${recipient_account} ${referenceNumber}`,
          JSON.stringify(row_item),
          transactionDate,
          new Date()
        ]
      );
      transaction_details_id = detailsInsert[0]?.ID;
      // debit and credit
      // update wallet now since this is a direct txn and is presumed successful
      if (creditToWallet) {
        await this.creditToWalletWithLedgerEntry(
          runner.manager,
          transaction_details_id,
          creditToWallet,
          creditAmount
        );
      }
      if (debitFromWallet) {
        await this.debitFromWalletWithLedgerEntry(
          runner.manager,
          transaction_details_id,
          debitFromWallet,
          creditAmount,
          feeAmount
        );
      }

      /* save details to bulk disbursement items */
      await runner.manager.getRepository(BulkDisbursementItems).insert({
        bulkDisbursementId: bd_object.id,
        receivingBankIdentifierCode: TPAY_BIC,
        recipientAccountNumber: creditToWallet.accountNumber,
        recipientAccountName: recipientAccount.fullName,
        senderAccountNumber: debitFromWallet.accountNumber,
        currency: row_item.Currency,
        amount: creditAmount,
        purpose: row_item.Purpose,
        transactionReferenceNumber: row_item.MerchantReferenceNumber || referenceNumber,
        transactionFee: feeAmount,
        status: 1,
        remarks: 'Amount of ' + await numberFormat(creditAmount / 100) + ' successfully credited to wallet ' + creditToWallet.accountNumber,
        dateTimeCreated: transactionDate,
        dateTimeCredited: new Date()
      });

      await runner.commitTransaction();

      this.logger.debug(
        { row_item },
        `Transaction processed succesfully on row #${row_number}: ${recipient_account}.`,
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      return {
        done: true,
        amount: creditAmount,
        fee: feeAmount,
        message: `Transaction processed succesfully on row #${row_number}: Credited to ${recipient_account}.`
      };

    } catch (error) {
      this.logger.debug(
        { error, row_item },
        `Error encountered while processing fund transfer transaction on row # ${row_number}: ${recipient_account}.`,
        'Queue Service - Transaction Service (Wallet Bulk Disbursement)'
      );
      if (runner.isTransactionActive) {
        await runner.rollbackTransaction();
      }
      return {
        done: false,
        amount: 0,
        fee: 0,
        message: `Error encountered while processing fund transfer transaction on row # ${row_number}: ${recipient_account}. Error: ${error.message}`
      };
    } finally {
      await runner.release();
    }
  }

  async creditToWalletWithLedgerEntry(
    manager: EntityManager,
    transactionDetailsId: number,
    creditToWallet: Wallet,
    creditAmount: number
  ) {
    try {
      let currentBalance = Number(creditToWallet.currentBalance);
      this.logger.debug(
        { currentBalance, creditAmount },
        'Crediting to wallet: ' + creditToWallet.accountNumber,
        'Queue Service - Transaction Service (Bulk Disbursement)'
      );

      const result = await manager.createQueryBuilder()
        .update(Wallet)
        .set({ currentBalance: () => `"currentBalance" + :amount` })
        .where("id = :id", { id: creditToWallet.id, amount: Math.round(creditAmount) })
        .returning(['currentBalance'])
        .execute();

      // create a running balance entry
      await this.dataSource.getRepository(RunningBalance).insert({
        transactionId: transactionDetailsId,
        walletId: creditToWallet.id,
        amount: Math.round(creditAmount),
        ending: result.raw[0].CurrentBalance,
      });

      await this.dataSource.query(
        `INSERT INTO Ledger 
          (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
          VALUES (@0, @1, @2, @3, @4)`,
        [transactionDetailsId, creditToWallet.id, Math.round(creditAmount), 'cr', new Date()]
      );
      /*
      await manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: creditToWallet.id,
        amount: Math.round(creditAmount),
        creditDebit: 'cr',
        dateTimeCreated: new Date()
      });
      */
    } catch (error) {
      this.logger.error(
        { error, creditToWallet, transactionDetailsId, creditAmount },
        'Error crediting to wallet: ' + creditToWallet.accountNumber,
        'Queue Service - Transaction Service (Bulk Disbursement)'
      );
      throw new RpcException({
        data: { error, creditToWallet, transactionDetailsId, creditAmount },
        statusCode: HttpStatusCode.UnprocessableEntity,
        code: 422422,
        message: 'Error crediting to wallet: ' + creditToWallet.accountNumber + '. Error: ' + error.message
      });
    }
  }

  async debitFromWalletWithLedgerEntry(
    manager: EntityManager,
    transactionDetailsId: number,
    debitFromWallet: Wallet,
    debitAmount: number,
    totalTransactionFee: number = 0
  ) {
    try {
      let currentBalance = Number(debitFromWallet.currentBalance);
      let total_debit = Number(debitAmount);
      if (totalTransactionFee) {
        total_debit += Number(totalTransactionFee);
        if (currentBalance >= total_debit) {
          this.logger.debug(
            { currentBalance, total_debit },
            'Debiting transaction fee from wallet (debitFromWllet): ' + debitFromWallet.accountNumber,
            'TraxionPay Service'
          );
          // create a ledger entry
          await this.dataSource.query(
            `INSERT INTO Ledger 
              (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
              VALUES (@0, @1, @2, @3, @4)`,
            [transactionDetailsId, debitFromWallet.id, Math.round(totalTransactionFee), 'dr', new Date()]
          );
          /*
          await manager.getRepository(Ledger).insert({
            transactionId: transactionDetailsId,
            walletId: debitFromWallet.id,
            amount: Math.round(totalTransactionFee),
            creditDebit: 'dr',
            dateTimeCreated: new Date()
          });
          */
        }
      }
      if (currentBalance >= total_debit) {
        this.logger.debug(
          { currentBalance, total_debit },
          'Debiting from wallet: ' + debitFromWallet.accountNumber,
          'Queue Service - Transaction Service (Bulk Disbursement)'
        );
        //console.log('Debiting from wallet: ' + debitFromWallet.accountNumber);
        // use atomic updates
        const result = await manager.createQueryBuilder()
          .update(Wallet)
          .set({ currentBalance: () => `"currentBalance" - :amount` })
          .where("id = :id", { id: debitFromWallet.id, amount: Math.round(total_debit) })
          .andWhere('currentBalance >= :debit_amount', { debit_amount: Math.round(total_debit) })
          .returning(['currentBalance'])
          .execute();

        if (result.affected === 0) {
          throw new RpcException({
            data: { transactionId: transactionDetailsId },
            statusCode: HttpStatusCode.NotModified,
            code: 409090,
            message: 'Consurrency conflict or Insufficient fund in wallet ID: ' + debitFromWallet.id
          });
        }

        // create a running balance entry
        await this.dataSource.getRepository(RunningBalance).insert({
          transactionId: transactionDetailsId,
          walletId: debitFromWallet.id,
          amount: Math.round(total_debit),
          ending: result.raw[0].CurrentBalance,
        });

        // create a ledger entry
        await this.dataSource.query(
          `INSERT INTO Ledger 
            (TransactionID, WalletID, Amount, CreditDebit, DateTimeCreated) 
            VALUES (@0, @1, @2, @3, @4)`,
          [transactionDetailsId, debitFromWallet.id, Math.round(debitAmount), 'dr', new Date()]
        );
        /*
        await manager.getRepository(Ledger).insert({
          transactionId: transactionDetailsId,
          walletId: debitFromWallet.id,
          amount: Math.round(debitAmount),
          creditDebit: 'dr',
          dateTimeCreated: new Date()
        });
        */
      }
    } catch (error) {
      this.logger.error(
        { error, debitFromWallet, transactionDetailsId },
        'Error debiting from wallet: ' + debitFromWallet.accountNumber,
        'Queue Service - Transaction Service (Bulk Disbursement)'
      );
      throw new RpcException({
        data: { error, debitFromWallet, transactionDetailsId },
        statusCode: HttpStatusCode.UnprocessableEntity,
        code: 422422,
        message: 'Error debiting from wallet: ' + debitFromWallet.accountNumber + '. Error: ' + error.message
      });
    }
  }

  async getPendingSendTransactionsToTal(manager: EntityManager, wallet: Wallet) {
    const send = await manager.getRepository(TransactionDetails)
      .createQueryBuilder('txn')
      .select("SUM(txn.transactionAmount)", "total")
      .where('txn.debitFromWalletId = :walletId', { walletId: wallet.id })
      .andWhere('txn.status = :status', { status: 0 })
      .getRawOne();
    return Number(send.total);
  }

  async getPendingReceiveTransactionsTotal(manager: EntityManager, wallet: Wallet) {
    const receive = await manager.getRepository(TransactionDetails)
      .createQueryBuilder('txn')
      .select("SUM(txn.transactionAmount)", "total")
      .where('txn.creditToWalletId = :walletId', { walletId: wallet.id })
      .andWhere('txn.status = :status', { status: 0 })
      .getRawOne();
    return Number(receive.total);
  }

  async getAvailableBalance(manager: EntityManager, wallet: Wallet, includeToReceive: boolean = false) {
    let currentBalance = Number(wallet.currentBalance);
    let pendingSendTotal = await this.getPendingSendTransactionsToTal(manager, wallet);
    let pendingReceiveTotal = 0;
    if (includeToReceive)
      pendingReceiveTotal = await this.getPendingReceiveTransactionsTotal(manager, wallet);
    const balance = (currentBalance - pendingSendTotal) + pendingReceiveTotal;
    return Number(balance);
  }

  async walletLimitReached(manager: EntityManager, wallet: Wallet, amount: number, data: { type: string }) {
    const today = new Date();
    const firstDate = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const transactionDetails = manager.getRepository(TransactionDetails)
      .createQueryBuilder('td')
      .innerJoinAndSelect('td.batchReference', 'batchReference')
      .innerJoinAndSelect('batchReference.transactionCode', 'transactionCode')
      .where('td.debitFromWalletId = :debitFromWalletId', { debitFromWalletId: wallet.id })
      .andWhere('td.status IN (:...statuses)', { statuses: [0, 1] })
      .andWhere('transactionCode.transactionCategoryId IN (:...transactionCategoryIDs)', { transactionCategoryIDs: [2, 4] })
      .andWhere('transactionCode.fundSourceTypeId IN (:...fundSourceTypeIds)', { fundSourceTypeIds: [4] })
      .select(['td.transactionAmount as transactionAmount'])

    const transactionDetailsMonthly = await transactionDetails
      .andWhere('td.dateTimeCreated BETWEEN :firstDate AND :lastDate', { firstDate, lastDate })
      .getRawMany();

    const transactionDetailsDaily = await transactionDetails
      .andWhere('td.dateTimeCreated BETWEEN :startOfDay AND :endOfDay', { startOfDay, endOfDay })
      .getRawMany();

    let totalSpentMonthly = transactionDetailsMonthly.reduce((sum, tx) => sum + tx.transactionAmount, 0) + amount;
    let totalSpentDaily = transactionDetailsDaily.reduce((sum, tx) => sum + tx.transactionAmount, 0) + amount;

    let walletScopePerTypes = await manager.getRepository(WalletScopePerType)
      .createQueryBuilder('ws')
      .innerJoinAndSelect('ws.walletScopeRules', 'walletScopeRules')
      .where({ walletScopeId: wallet.walletScopeId })
      .getMany();

    for (const walletScopePerType of walletScopePerTypes) {
      let ruleName = walletScopePerType.walletScopeRules.name;
      let limitAmount = walletScopePerType.walletScopeRules.scopeAmount;

      if (ruleName == 'Daily') {
        if (totalSpentDaily > limitAmount) {
          data.type = 'daily'
          return true;
        }
      } else if (ruleName == 'Monthly') {
        if (totalSpentMonthly > limitAmount) {
          data.type = 'monthly'
          return true
        }
      }
    }
    return false;
  }

  async toBase36BigInt(num: bigint): Promise<string> {
    if (num === 0n) return "0";
    const base36Chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let result = "";
    while (num > 0n) {
      const remainder = Number(num % 36n);
      result = base36Chars[remainder] + result;
      num = num / 36n;
    }
    return result;
  }

  async generateTransactionReferenceNumber(applicationId: number): Promise<string> {
    const applicationRepository = this.dataSource.getRepository(Application);
    try {
      const application = await applicationRepository.findOne({
        where: {
          id: applicationId
        },
        select: {
          id: true,
          code2: true
        }
      });
      if (!application) {
        this.logger.error(
          application,
          'Application details not found.',
          'Queue Service - InstaPay Webhook'
        );
      }
      let seconds = await this.toBase36BigInt(BigInt(microtime.now()));
      return `${application.code2}${seconds}`;
    } catch (error) {
      this.logger.error(
        error,
        'Error generating transaction reference number',
        'Queue Service - InstaPay Webhook'
      );
    }
  }

  async generateMerchantReferenceNumber(MerchantID: number | null): Promise<string> {
    const merchantRepository = this.dataSource.getRepository(Merchant);
    try {
      const merchant = await merchantRepository.findOne({
        where: {
          id: MerchantID
        },
        select: {
          id: true,
          businessName: true
        }
      });
      let prefix = 'UNKTPM';
      if (merchant) {
        prefix = merchant.businessName.substring(0, 3);
        prefix += merchant.businessName.slice(-3);
        prefix = prefix.toUpperCase();
      }
      let seconds = microtime.now();
      return `${prefix}${seconds}`;
    } catch (error) {
      this.logger.error(error, 'Error generating integrator reference number', 'Queue Service - Transaction Service');
      throw new Error('Merchant details not found. ' + error.message);
    }
  }

  async queryPendingTransactions(params): Promise<any> {
    // force fail all transactions that are 5 days old
    let day_old = parseInt(process.env.FORCE_FAIL_OLD_TXN || '5');
    const transactionRepository = this.dataSource.getRepository(TransactionDetails);
    try {
      this.logger.debug({ day_old, params }, 'Querying pending transactions', 'Queue Service - Transaction Service');
      const cutoffDate = new Date(Date.now() - day_old * 24 * 60 * 60 * 1000);

      // Fetch in batches
      const batchSize = 100;
      let offset = 0;
      let hasMore = true;

      while (hasMore) {
        const transactions = await transactionRepository
          .createQueryBuilder('t')
          .select('t.id')
          .where("t.status = :status", { status: 0 })
          .andWhere("t.dateTimeCreated < :cutoffDate", { cutoffDate })
          .orderBy("t.id", "ASC")
          .offset(offset)
          .limit(batchSize)
          .getMany();

        if (transactions.length === 0) {
          hasMore = false;
          break;
        }

        for (const tx of transactions) {
          await transactionRepository
            .createQueryBuilder()
            .update()
            .set({
              status: -1,
              dateTimeStatusUpdated: () => 'CURRENT_TIMESTAMP',
            })
            .where("id = :id", { id: tx.id })
            .execute();
        }

        offset += transactions.length;
      }

      return true;

    } catch (error) {
      this.logger.error(error, 'Error querying pending transactions', 'Queue Service - Transaction Service');
      throw new Error('Error querying pending transactions.' + error.message);
    }
  }

  async sendTransactionList(params) {

    let {
      userId,
      walletId,
      personId,
      status,
      applicationId,
      fromDate,
      toDate,
      type,
      email
    } = params;

    if (!walletId) {
      throw new RpcException({
        statusCode: HttpStatus.BAD_REQUEST,
        code: 4000,
        message: 'Wallet entity not found based on specified criteria.',
        data: { params },
      });
    }

    let transactionCodeIds = null;
    if (transactionCodeIds) {
      transactionCodeIds = transactionCodeIds.split(",").map(n => parseInt(n));
    }

    const qb = this.dataSource
      .getRepository(TransactionDetails)
      .createQueryBuilder('transactionDetails')
      .select([
        'transactionDetails.id',
        'transactionDetails.transactionReferenceNumber',
        'transactionDetails.integratorReferenceNumber',
        'transactionDetails.aggregatorReferenceNumber',
        'transactionDetails.transactionAmount',
        'transactionDetails.transactionFee',
        'transactionDetails.status',
        'transactionDetails.dateTimeCreated',
        'transactionDetails.dateTimeStatusUpdated',
        'transactionDetails.remarks',
        'transactionDetails.description',

      ])
      .innerJoin('transactionDetails.batchReference', 'batchReference')
      .addSelect([
        'batchReference.id',
        'batchReference.batchReferenceNumber',
        'batchReference.tenderId',
        'batchReference.applicationId',
        'batchReference.transactionCodeId',
      ])
      .innerJoin('batchReference.transactionCode', 'transactionCode')
      .addSelect(['transactionCode.transactionCode', 'transactionCode.name', 'transactionCode.alias'])
      .innerJoin('batchReference.application', 'application')
      .addSelect(['application.name'])
      .leftJoin('transactionDetails.aggregator', 'aggregator')
      .addSelect(['aggregator.id', 'aggregator.code', 'aggregator.name'])
      .leftJoin('transactionDetails.ledgers', 'ledgers')
      .addSelect([
        'ledgers.id',
        'ledgers.amount',
        'ledgers.creditDebit',
        'ledgers.walletId',
      ])
      .leftJoin('transactionDetails.runningBalance', 'runningBalance')
      .addSelect([
        'runningBalance.id',
        'runningBalance.walletId',
        'runningBalance.beginning',
        'runningBalance.amount',
        'runningBalance.ending',
      ])
      .leftJoin('transactionDetails.creditToWallet', 'creditToWallet')
      .addSelect([
        'creditToWallet.id',
        'creditToWallet.walletCode',
        'creditToWallet.accountNumber',
      ])
      .leftJoin('transactionDetails.debitFromWallet', 'debitFromWallet')
      .addSelect([
        'debitFromWallet.id',
        'debitFromWallet.walletCode',
        'debitFromWallet.accountNumber',
      ])
      .leftJoin('transactionDetails.instapay', 'instapay')
      .addSelect([
        'instapay.senderAccountName',
        'instapay.senderAccountNumber',
      ]).where(
        new Brackets(qb => {
          qb.where("creditToWallet.id = :walletId", { walletId: walletId })
            .orWhere("debitFromWallet.id = :walletId", { walletId: walletId })
        })
      )

    if (transactionCodeIds) {
      qb.andWhere("batchReference.transactionCodeId IN (:...transactionCodeIds)", { transactionCodeIds });
    }

    if (status) {
      qb.andWhere('transactionDetails.status = :status', { status: status });
    }
    if (fromDate && toDate) {
      qb.andWhere("transactionDetails.dateTimeCreated BETWEEN :fromDate AND :toDate", {
        fromDate: fromDate,
        toDate: toDate,
      });
    }

    if (type) {
      switch (type) {
        case 'cr': {
          qb.andWhere('transactionDetails.creditToWalletId = :walletId', { walletId: walletId });
          break;
        }
        case 'dr': {
          qb.andWhere('transactionDetails.debitFromWalletId = :walletId', { walletId: walletId });
          break;
        }
        case 'crdr': {
          qb.andWhere(
            new Brackets((qb) => {
              qb.where('transactionDetails.creditToWalletId = :walletId', { walletId: walletId })
                .orWhere('transactionDetails.debitFromWalletId = :walletId', { walletId: walletId })
            })
          );
          break;
        }
      }
    } else {
      qb.andWhere(
        new Brackets(qb => {
          qb.where("creditToWallet.id = :walletId", { walletId: walletId })
            .orWhere("debitFromWallet.id = :walletId", { walletId: walletId })
        })
      );
    }

    qb.orderBy("transactionDetails.dateTimeCreated", "DESC")
      .addOrderBy("transactionDetails.id", "DESC")

    const result = await qb.getManyAndCount();
    const transactionList = result[0];

    const personDetails = await this.dataSource.getRepository(PersonContact)
      .createQueryBuilder("pc")
      .select(["pc.value as value", "pc.contactOptionId as contactOptionId", "wallet.accountNumber as accountNumber"])
      .innerJoin('Wallet', 'wallet', 'wallet.PersonID = pc.personId')
      .where("wallet.id = :walletId", { walletId: walletId })
      .andWhere("pc.contactOptionId IN (:...contactOptionIds)", { contactOptionIds: [2] })
      .orderBy("pc.ID", "ASC")
      .getRawOne();

    const statusText = {
      '-1': 'Failed',
      '-2': 'Failed',
      '1': 'Success',
      '0': 'Pending',
      '2': 'Reversal'
    }

    const buffer = await this.excelService.generateExcel([
      { header: 'Email', key: 'email' },
      { header: 'Debitor Account', key: 'debitorAccount' },
      { header: 'Creditor Account', key: 'creditorAccount' },
      { header: 'Transaction Code', key: 'transactionCode' },
      { header: 'Transaction Name', key: 'transactionName' },
      { header: 'Transaction Reference Number', key: 'transactionReferenceNumber' },
      { header: 'Status', key: 'status' },
      { header: 'Date', key: 'dateTimeCreated' },
      { header: 'Transaction Type', key: 'transactionType' },
      { header: 'Transaction Amount', key: 'transactionAmount' },
      { header: 'Transaction Fee', key: 'transactionFee' },
      { header: 'Running Balance', key: 'runningBalance' },
    ], transactionList.map((value) => {

      let isCredit = (String(value?.creditToWallet?.id) == String(walletId))
      let runningBalance = Array.isArray(value?.runningBalance) && value?.runningBalance.find(balance =>
        String(balance.walletId) == String(walletId)
      )
      return {
        'email': personDetails?.email,
        'debitorAccount': value?.debitFromWallet?.accountNumber || '',
        'creditorAccount': value?.creditToWallet?.accountNumber || '',
        'transactionCode': value.batchReference?.transactionCode?.transactionCode,
        'transactionName': value.batchReference?.transactionCode?.alias,
        'transactionReferenceNumber': value.transactionReferenceNumber,
        'status': statusText?.[value.status.toString()] || value.status,
        'dateTimeCreated': moment(new Date(value.dateTimeCreated)).format('YYYY-MM-DD HH:mm:ss'),
        'transactionType': isCredit ? 'Credit' : 'Debit',
        'transactionAmount': moneyFormatter((value.transactionAmount - value.transactionFee) / 100),
        'transactionFee': moneyFormatter((value.transactionFee) / 100),
        'runningBalance': runningBalance?.ending ? moneyFormatter((runningBalance.ending) / 100) : ''
      }
    }))

    const application = await this.dataSource.getRepository(Application).findOneBy({
      id: applicationId,
    });


    // For testing the attachment file generate
    /*
      const downloadsDir = path.join(__dirname, '..', '..', 'downloads');
      if (!fs.existsSync(downloadsDir)) {
        fs.mkdirSync(downloadsDir);
      }
      console.log(downloadsDir)
      fs.writeFileSync(path.join(downloadsDir, 'transaction_history.xlsx'), buffer);
    */
    const base64Excel = buffer.toString('base64');
    this.mailService.sendEmailAttachment({
      emailTo: email,
      subject: `${application.name} - Transaction History List`,
      applicationId: applicationId,
      content: `
      <p>Hi,</p>

      <p>We've attached the transaction history list you requested. Please review the file at your convenience.</p>

      <p>If you have any questions or need further assistance, feel free to reach out.</p>

      <p>Best regards,<br/>
      Traxion Tech</p>
      `,
      attachments: [
        {
          content: base64Excel,
          filename: 'transaction_history.xlsx',
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          disposition: 'attachment',
        }
      ]
    });
  }


  async sendMemberList(params) {

    const persons = await this.dataSource.getRepository(Person)
      .createQueryBuilder('p')
      .innerJoinAndSelect('p.user', 'user')
      .innerJoinAndSelect('p.personMetadatas', 'personMetadatas')
      .innerJoinAndSelect('p.wallets', 'wallets')
      .innerJoinAndSelect('p.personContacts', 'personContacts')
      .where("personMetadatas.applicationId = :appId", { appId: params.applicationId })
      .andWhere("personMetadatas.key = :key", { key: 'MEMBER_NUMBER' })
      .andWhere("personContacts.contactOptionId = :contactOptionId", { contactOptionId: 1 })
      .orderBy('p.firstName', 'ASC')
      .addOrderBy('p.lastName', 'ASC')
      .getMany();

    const buffer = await this.excelService.generateExcel([
      { header: 'First Name', key: 'firstName' },
      { header: 'Last Name', key: 'lastName' },
      { header: 'Mobile Number', key: 'mobileNumber' },
      { header: 'Traxionpay Account Number', key: 'accountNumber' },
      { header: 'PSSLAI Member Number', key: 'psslaiAccountNumber' },
      { header: 'Account Status', key: 'accountStatus' },
      { header: 'eKYC Status', key: 'kycStatus' },
      { header: 'Datetime registered', key: 'dateTimeCreated' },
      { header: 'Datetime of ekyc verification', key: 'dateEkyc' },
    ], persons.map((value) => {
      let kycStatus = {
        '1': 'UNVERIFIED',
        '2': 'PENDING',
        '3': 'VERIFIED'
      }

      return {
        'firstName': value.firstName,
        'lastName': value.lastName,
        'mobileNumber': value['personContacts'] ? value['personContacts'].length > 0 ? value['personContacts'][0]['value'] : '' : '',
        'accountNumber': value['wallets'] ? value['wallets'].length > 0 ? value['wallets'][0]['accountNumber'] : '' : '',
        'accountStatus': value.user.isActive ? 'ACTIVE' : 'DEACTIVATED',
        'psslaiAccountNumber': value['personMetadatas'] ? value['personMetadatas'].length > 0 ? value['personMetadatas'][0]['value'] : '' : '',
        'kycStatus': value.kycStatus ? kycStatus?.[String(value.kycStatus)] || value.kycStatus : 'UNVERIFIED',
        'dateTimeCreated': value.dateRegister ? moment(new Date(value.dateRegister)).format('LLL') : '',
        'dateEkyc': value.dateKycVerify ? moment(new Date(value.dateKycVerify)).format('LLL') : ''
      }
    }))

    const application = await this.dataSource.getRepository(Application).findOneBy({
      id: params.applicationId,
    });

    const base64Excel = buffer.toString('base64');
    this.mailService.sendEmailAttachment({
      emailTo: params.email,
      subject: `${application.name} - Member List`,
      applicationId: params.applicationId,
      content: `
      <p>Hi,</p>

      <p>We've attached the members list you requested. Please review the file at your convenience.</p>

      <p>If you have any questions or need further assistance, feel free to reach out.</p>

      <p>Best regards,<br/>
      Traxion Tech</p>
      `,
      attachments: [
        {
          content: base64Excel,
          filename: 'member_list.xlsx',
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          disposition: 'attachment',
        }
      ]
    });

    let seconds = microtime.now();
    return `ML-${seconds}`;
  }
}