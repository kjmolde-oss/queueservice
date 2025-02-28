import { HttpService } from "@nestjs/axios";
import { Inject, Injectable } from "@nestjs/common";
import { InjectDataSource } from "@nestjs/typeorm";
import { Logger } from "nestjs-pino";
import { Brackets, DataSource, EntityManager, Repository } from "typeorm";
import { firstValueFrom } from "rxjs";
import { v4 as uuid } from 'uuid';
import { Institution } from "src/database/entities/institution.entity";
import { QrphReferenceLabel } from "src/database/entities/qrph.reference.label.entity";
import { InstaPayTransactionLogs } from "src/database/entities/instapay.transaction.logs.entity";
import { User } from "src/database/entities/user.entity";
import { Ledger } from "src/database/entities/ledger.entity";
import { TransactionDetails } from "src/database/entities/transaction.details.entity";
import { Wallet } from "src/database/entities/wallet.entity";
import { Application } from "src/database/entities/application.entity";
import * as microtime from "microtime";
import { TransactionHeader } from "src/database/entities/transaction.header.entity";
import { UserConfig } from "src/database/entities/user.config.entity";
import { ClientProxy } from "@nestjs/microservices";
import { dateFormat, getCurrentBalance, getPersonsTransactionalDetails, getTransactionFee, numberFormat } from "src/utils/helper.functions";
import { QRPHMode3FundTransfers } from "src/database/entities/qrph.mode3.fund.transfers.entity";
import { Merchant } from "src/database/entities/merchant.entity";

@Injectable()
export class InstapayService {
  private INSTAPAY_FEE;
  private BATCH_INSTAPAY_FEE;
  private CTM_URL;
  private BRANKAS_URL;
  private INSTAPAY_URL;
  private AUTH_HEADER;

  private UB_URL;
  private CLIENT_ID;
  private CLIENT_SECRET;
  private PARTNER_ID;
  private USERNAME;
  private PASSWORD;
  private banks;
  private tokenData;
  private routes;
  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
    @Inject('INTERNAL_SERVICE')
    private readonly client: ClientProxy,
    private readonly logger: Logger

  ) {
    this.INSTAPAY_FEE = parseFloat(process.env.INSTAPAY_FEE);
    this.BATCH_INSTAPAY_FEE = parseFloat(process.env.BATCH_INSTAPAY_FEE);
    this.INSTAPAY_URL = process.env.INSTAPAY_URL;
    this.CTM_URL = process.env.CTM_URL;
    this.BRANKAS_URL = process.env.BRANKAS_URL;

    this.UB_URL = process.env.UB_URL;
    this.CLIENT_ID = process.env.UB_CLIENT_ID;
    this.CLIENT_SECRET = process.env.UB_CLIENT_SECRET;
    this.PARTNER_ID = process.env.UB_PARTNER_ID;
    this.USERNAME = process.env.UB_USERNAME;
    this.PASSWORD = process.env.UB_PASSWORD;
  }

  async processInstaPayWebhook(params) {
    let instapayTransactionLogId;
    delete params.instapayAuth;
    // save this transaction details received for audit
    await this.dataSource.getRepository(InstaPayTransactionLogs)
      .insert({
        transactionDetails: JSON.stringify(params),
        thirdPartyReferenceNumber: params.referenceNumber,
        senderAccountName: params.senderAccountName,
        senderAccountNumber: params.senderAccountNumber,
        datetimeRecorded: new Date()
      }).then(result => {
        instapayTransactionLogId = result.raw[0].ID;
      });;
    if (params['isReceiving']) {
      return await this.receiveCreditTransfer(params, instapayTransactionLogId);
    } else {
      return await this.checkTransaction(params);
    }

    /*
    let response = await firstValueFrom(
      this.transactionClient.send(
        { cmd: 'instapay-webhook' },
        { ...data, instapayAuth },
      ),
    );

    // if sms notification is required
    let smsData = response.sms;
    if (smsData?.mobile) {
      this.queueClient.emit({ cmd: 'send-sms-notification' }, smsData);
      if (smsData?.receiverMobile) {
        smsData.mobile = smsData?.receiverMobile;
        this.queueClient.emit({ cmd: 'send-sms-notification' }, smsData);
      }
    }

    // if email notification is required
    let receiptData = response?.receiptData;
    if (receiptData && receiptData.email) {
      let emailData = {
        emailTo: receiptData.email,
        subject: 'Bank Transfer Receipt',
        template: 'BankTransferReceiptEmail',
        context: {
          AccountName: receiptData.accountName,
          AccountNo: receiptData.accountNumber,
          Amount: receiptData.amount,
          Fee: receiptData.fee,
          Date: receiptData.date,
          Channel: receiptData.channel,
          RefNo: receiptData.aggregatorReferenceNumber,
          TraceNo: receiptData.referenceNumber,
          Bank: receiptData?.bank,
        },
      };
      this.queueClient.emit({ cmd: 'send-email-notification' }, emailData);
    }
    delete response?.receiptData;
    return response;
    */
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
      const application = await applicationRepository.findOneBy({
        id: applicationId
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

  async creditToWalletWithLedgerEntry(
    manager: EntityManager,
    transactionDetailsId: number,
    creditToWallet: Wallet,
    creditAmount: number,
    totalTransactionFee: number = 0
  ) {
    let currentBalance = Number(creditToWallet.currentBalance);
    this.logger.debug(
      { currentBalance, creditAmount },
      'Crediting to wallet: ' + creditToWallet.accountNumber,
      'TraxionPay Service'
    );
    await manager.getRepository(Wallet).update(
      { id: creditToWallet.id },
      { currentBalance: (currentBalance + creditAmount) }
    );
    // create a ledger entry
    await manager.getRepository(Ledger).insert({
      transactionId: transactionDetailsId,
      walletId: creditToWallet.id,
      amount: creditAmount,
      creditDebit: 'cr',
      dateTimeCreated: new Date()
    });
    if (totalTransactionFee) {
      // create a ledger entry
      await manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: creditToWallet.id,
        amount: totalTransactionFee,
        creditDebit: 'dr',
        dateTimeCreated: new Date()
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
    let currentBalance = Number(debitFromWallet.currentBalance);
    let total_debit = Number(debitAmount);
    if (totalTransactionFee) {
      total_debit += Number(totalTransactionFee);
      // create a ledger entry
      await manager.getRepository(Ledger).insert({
        transactionId: transactionDetailsId,
        walletId: debitFromWallet.id,
        amount: totalTransactionFee,
        creditDebit: 'dr',
        dateTimeCreated: new Date()
      });
    }
    if (currentBalance < total_debit) {
      this.logger.debug(
        { debitFromWallet },
        'Account to be debited does not have enough balance to proceed with the transaction.',
        'TraxionPay Service'
      );
    }
    this.logger.debug(
      { currentBalance, total_debit },
      'Debiting from wallet: ' + debitFromWallet.accountNumber,
      'TraxionPay Service'
    );
    await manager.getRepository(Wallet).update(
      { id: debitFromWallet.id },
      { currentBalance: Number(currentBalance - total_debit) }
    );
    // create a ledger entry
    await manager.getRepository(Ledger).insert({
      transactionId: transactionDetailsId,
      walletId: debitFromWallet.id,
      amount: Number(debitAmount),
      creditDebit: 'dr',
      dateTimeCreated: new Date()
    });
  }

  async authenticate(auth) {
    this.AUTH_HEADER = {
      Authorization: auth,
      'content-type': 'application/json',
    };
  }

  async getBankDataByBic(bic: string) {
    const institution = await this.dataSource.getRepository(Institution)
      .findOneBy({
        bic: bic
      });
    return institution;
  }

  async receiveCreditTransfer(params, instapayTransactionLogId) {

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    const aggregatorId = 2; // defaults to InstaPay
    const accountNumber = params['accountNumber'];
    const pesoAmount = params['amount'];
    const amount = parseFloat(pesoAmount) * 100; // convert the value to cents
    const thirdPartyReferenceNumber = params['referenceNumber'];
    const transactionType = params['type'];
    const incomingReferenceLabel = params.referenceLabel ?? null;
    const senderAccountNumber = params.senderAccountNumber ?? null;
    const senderAccountName = params.senderAccountName ?? null;
    let institutionId = params.institutionID ?? 2122;

    try {
      if (params['status'] == 'ACTC') {
        let bic = params?.referenceNumber.slice(8, 19);
        const institution = await this.getBankDataByBic(bic);

        if (institution) {
          institutionId = institution.id;
        }

        let isPayme = false;
        let isCtm = false;
        let transactionFee = 0;
        let transactionFeeCashout = [];
        let referenceLabel;
        let applicationId = 1;

        if (incomingReferenceLabel) {
          referenceLabel = await this.dataSource.getRepository(QrphReferenceLabel)
            .findOneBy({
              referenceLabel: incomingReferenceLabel
            });

          if (referenceLabel) {
            let referenceData = JSON.parse(referenceLabel.requestPayload);
            applicationId = referenceLabel.applicationId;

            if (referenceData?.transactionFee) {
              transactionFee = referenceData.transactionFee;
            }

            if (referenceData?.transactionFeeCashout) {
              transactionFeeCashout.push(referenceData.transactionFeeCashout);
            }
          }
        }

        if (amount < 0) {
          this.logger.error(
            { transactionId: thirdPartyReferenceNumber, ...params },
            'Invalid amount detected.',
            'Queue Service - InstaPay Webhook'
          );
          return 0;
        }

        if (accountNumber.length != 16) {
          // make sure mobile number is in the format 09xx1234567
        }

        let account = await runner.manager.getRepository(User)
          .createQueryBuilder('u')
          .innerJoin('u.person', 'p')
          .leftJoin('p.personContacts', 'pc')
          .leftJoin('p.wallets', 'w')
          .orWhere('w.accountNumber = :accountNumber', { accountNumber: accountNumber })
          .orWhere(
            new Brackets((qb) => {
              qb.where('pc.value = :value', { value: accountNumber })
                .andWhere('pc.isActive = :isActive', { isActive: true })
                .andWhere('pc.isPrimary = :isPrimary', { isPrimary: true })
            })
          )
          .select([
            'w.id as walletId',
            'p.id as personId',
            'p.personCode as personCode',
            'p.kycStatus as kycStatus',
            'u.id as userId'
          ])
          .getRawOne();


        if (!account) {
          this.logger.error(
            { ...account, ...params },
            'Account cannot be verified.',
            'Queue Service - InstaPay Webhook'
          );
          return 0;
        }
        if (account.kycStatus != 3) {
          this.logger.error(
            { transactionId: thirdPartyReferenceNumber, ...params },
            'NOTICE: Person is not yet verified.',
            'Queue Service - InstaPay Webhook'
          );
          // return 0;
        }

        const merchantDetails = await runner.manager.getRepository(Merchant)
          .findOneBy({
            personId: account.personId
          });

        const transactionFeeObject = await getTransactionFee(this.dataSource, {
          amount: amount,
          institutionId: institutionId,
          transactionCodeId: (transactionType == 'QP2M' ? 14 : 10),
          transactionCode: null,
          applicationId: null,
          userId: null,
          merchantId: merchantDetails?.id || null
        });

        /*
        transaction.totalAmount = Number(transactionFee.totalAmount);
        transaction.feeAmount = Number(transactionFee.feeAmount);
        transaction.creditAmount = Number(transactionFee.amount);
        */

        let transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);
        let transactionHeaderRepo = runner.manager.getRepository(TransactionHeader);
        let walletRepo = runner.manager.getRepository(Wallet);

        let referenceNumber = await this.generateTransactionReferenceNumber(applicationId);
        let batchReferenceNumber = uuid();

        let transactionDate = new Date();

        let header_id;
        await transactionHeaderRepo.insert({
          batchReferenceNumber: batchReferenceNumber,
          transactionCodeId: transactionType == 'QP2M' ? 14 : 10, // ITP103020 | ITP303020 P2P | P2M
          tenderId: 2,
          applicationId: applicationId,
          transactionDate: transactionDate,
          remarks: `Received credit transfer from InstaPay; SenderAccountNumber: ${senderAccountNumber}, SenderAccountName: ${senderAccountName}. Ref: ${thirdPartyReferenceNumber}.`,
          dateTimeCreated: transactionDate
        }).then(result => {
          header_id = result.raw[0].ID;
        });

        let transaction_details_id;
        const transactionDetails = await transactionDetailsRepo.insert({
          batchReferenceId: header_id,
          transactionReferenceNumber: referenceNumber,
          institutionId: institutionId,
          aggregatorId: aggregatorId,
          integratorReferenceNumber: thirdPartyReferenceNumber,
          aggregatorReferenceNumber: thirdPartyReferenceNumber,
          transactionAmount: transactionFeeObject.totalAmount,
          transactionFee: transactionFeeObject.feeAmount,
          creditToWalletId: account.walletId,
          status: 1,
          remarks: `Received credit transfer from InstaPay; SenderAccountNumber: ${senderAccountNumber}, SenderAccountName: ${senderAccountName}. Ref: ${thirdPartyReferenceNumber}.`,
          dateTimeCreated: transactionDate,
          dateTimeStatusUpdated: transactionDate
        }).then(result => {
          transaction_details_id = result.raw[0].ID;
        });

        const creditToWallet = await walletRepo.findOneBy({ id: account?.walletId });

        if (creditToWallet) {
          await this.creditToWalletWithLedgerEntry(
            runner.manager,
            transaction_details_id,
            creditToWallet,
            transactionFeeObject.amount, // credit amount to the recipient and the fee will be debited from wallet too.
            transactionFeeObject.feeAmount
          );

          const newRecipientBalance = await getCurrentBalance(runner.manager, creditToWallet.id);
          const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
          const peso_amount = await numberFormat(pesoAmount);
          const transfer_date = await dateFormat(transactionDate);

          // inform recipient of the transaction via WebSockets
          this.client.emit({ cmd: 'private-app-notification' }, {
            personCode: account.personCode.toLowerCase(),
            applicationId: applicationId,
            message: {
              type: 'message',
              title: 'Fund Transfer Notification',
              text: `You have received PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with Ref. No.: ${referenceNumber}. Your new balance is PHP ${new_recipient_balance_amount}.`,
            }
          }).subscribe({
            next: () => console.log('Message sent successfully for ' + referenceNumber),
            error: (err) => console.error('Failed to send message', err),
          });
          if (referenceLabel) {
            this.client.emit({ cmd: 'private-app-notification' }, {
              personCode: account.personCode.toLowerCase(),
              applicationId: applicationId,
              message: {
                type: 'success',
                title: 'QRPH Payment Notification',
                text: `You have received a payment of PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with TRX. NO.: ${referenceNumber} from QR REF.: ${incomingReferenceLabel}. Your new balance is PHP ${new_recipient_balance_amount}.`,
                data: {
                  transactionReferenceNumber: referenceNumber,
                  aggregatorReferenceNumber: thirdPartyReferenceNumber,
                  qrReferenceLabel: incomingReferenceLabel
                }
              }
            }).subscribe({
              next: () => console.log('Message sent successfully for ' + referenceNumber),
              error: (err) => console.error('Failed to send message', err),
            });
          }

          // inform recipient of the transaction via webhook URL
          await this.informRecipient(merchantDetails?.cashInWebhookURL, thirdPartyReferenceNumber, params);
        }

        // update qr reference label - attach aggregator
        if (referenceLabel) {
          if (Number(referenceLabel.mode) !== 3) {
            await this.dataSource.getRepository(QrphReferenceLabel)
              .update({ id: referenceLabel.id }, { aggregatorReferenceNumber: thirdPartyReferenceNumber, isExpired: true });
          } else {
            /* insert an entry to mode 3 fund transfers  */
            await this.dataSource.getRepository(QRPHMode3FundTransfers)
              .insert({
                referenceLabelId: referenceLabel.id,
                referenceNumber: thirdPartyReferenceNumber,
                amount: amount,
                type: 'cr',
                dateTimeCreated: transactionDate
              });
          }
        }

        if (instapayTransactionLogId) {
          await runner.manager.getRepository(InstaPayTransactionLogs)
            .update({ id: instapayTransactionLogId }, { status: 1, transactionId: transaction_details_id });
        }

        await runner.commitTransaction();

      } else {
        await runner.rollbackTransaction();
        this.logger.error(
          { ...params },
          'Unexpected status received.',
          'Queue Service - InstaPay Webhook'
        );
      }
    } catch (error) {
      this.logger.error(
        { ...params },
        'An error occurred while processing InstaPay Webhook. ' + error.message,
        'Queue Service - InstaPay Webhook'
      );
      await runner.rollbackTransaction();
    }

    if (transactionType == 'QP2M') {
      // notify ctm core of the transaction, whether or not it's for them
      let url = this.CTM_URL + 'transaction/qr-ph/webhook/';
      try {
        const ctmResponse = await firstValueFrom(
          this.httpService.post(url, JSON.stringify(params), {
            headers: this.AUTH_HEADER,
          }),
        );
        this.logger.debug(
          { params: params, response: ctmResponse },
          'Successful webhook call response from ctm core.',
          'Queue Service - InstaPay Webhook'
        );
      } catch (error) {
        this.logger.error(
          { params },
          'Webhook call issue with ctm core: ' + error.message,
          'Queue Service - InstaPay Webhook'
        );
      }
    }

    return {
      isProcessed: true,
    };
  }

  async informRecipient(cashInUrl: string, aggregatorReferenceNumber: string, params) {
    // if available
    if (cashInUrl) {
      try {
        let url = cashInUrl;
        if (url) {
          let payload = {
            referenceNumber: aggregatorReferenceNumber,
            status: 1,
            errorCode: params?.errorCode ?? '',
            amount: parseFloat(params['amount']),
            referenceLabel: params?.referenceLabel || '',
          };
          const thirdPartyResponse = await firstValueFrom(
            this.httpService.post(url, JSON.stringify(payload), {
              headers: { 'content-type': 'application/json' },
            }),
          );

          this.logger.debug(
            { thirdPartyResponse },
            '3rd Party success webhook call: ' + JSON.stringify(thirdPartyResponse),
            'Queue Service - InstaPay Webhook'
          );
        } else {
          this.logger.debug(
            { params },
            'User does not have a cash in call back URL.',
            'Queue Service - InstaPay Webhook'
          );
        }
      } catch (error) {
        this.logger.error(
          { params },
          '3rd Party webhook call issue: ' + JSON.stringify(error),
          'Queue Service - InstaPay Webhook'
        );
      }
    }
  }

  async checkTransaction(params) {

    const runner = this.dataSource.createQueryRunner();
    await runner.connect();
    await runner.startTransaction();

    const aggregatorId = 2; // defaults to InstaPay
    const accountNumber = params['accountNumber'];
    const pesoAmount = params['amount'];
    const amount = parseFloat(pesoAmount) * 100; // convert the value to cents
    const thirdPartyReferenceNumber = params['referenceNumber'];
    const transactionType = params['type'];
    const incomingReferenceLabel = params.referenceLabel ?? null;
    const senderAccountNumber = params.senderAccountNumber ?? null;
    const senderAccountName = params.senderAccountName ?? null;
    let institutionId = params.institutionID ?? 2122;

    try {
      if (params['status'] == 'ACTC') {
        let transactionDetailsRepo = runner.manager.getRepository(TransactionDetails);
        let walletRepo = runner.manager.getRepository(Wallet);
        const transaction = await transactionDetailsRepo.findOneBy({
          aggregatorReferenceNumber: thirdPartyReferenceNumber
        });

        if (transaction) {
          // update to successful, not receiving so just update wallet with ledger entries
          await transactionDetailsRepo.update({ id: transaction.id }, { status: 1 });
          // update ledger and wallet, this is not receiving, so only update if debitfromwalletid is present
          const debitFromWallet = await walletRepo.findOneBy({ id: transaction.debitFromWalletId });
          if (debitFromWallet) {
            await this.debitFromWalletWithLedgerEntry(
              runner.manager,
              transaction.id,
              debitFromWallet,
              amount
            );

            /*
            let transactionDate = new Date();
            const newRecipientBalance = await getCurrentBalance(runner.manager, debitFromWallet.id);
            const new_recipient_balance_amount = await numberFormat(newRecipientBalance / 100);
            const peso_amount = await numberFormat(pesoAmount);
            const transfer_date = await dateFormat(transactionDate);

            // inform recipient of the transaction via WebSockets
            this.client.emit({ cmd: 'private-app-notification' }, {
              personCode: account.personCode.toLowerCase(),
              applicationId: referenceLabel?.applicationId || 1,
              message: {
                type: 'message',
                title: 'Fund Transfer Notification',
                text: `You have received PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with Ref. No.: ${referenceNumber}. Your new balance is PHP ${new_recipient_balance_amount}.`,
              }
            }).subscribe({
              next: () => console.log('Message sent successfully for ' + referenceNumber),
              error: (err) => console.error('Failed to send message', err),
            });
            if (referenceLabel) {
              this.client.emit({ cmd: 'private-app-notification' }, {
                personCode: account.personCode.toLowerCase(),
                applicationId: referenceLabel.applicationId,
                message: {
                  type: 'success',
                  title: 'QRPH Payment Notification',
                  text: `You have received a payment of PHP ${peso_amount} from InstaPay (${senderAccountName ?? 'Unknown'}) on ${transfer_date} with TRX. NO.: ${referenceNumber} from QR REF.: ${incomingReferenceLabel}. Your new balance is PHP ${new_recipient_balance_amount}.`,
                  data: {
                    transactionReferenceNumber: referenceNumber,
                    aggregatorReferenceNumber: thirdPartyReferenceNumber,
                    qrReferenceLabel: incomingReferenceLabel
                  }
                }
              }).subscribe({
                next: () => console.log('Message sent successfully for ' + referenceNumber),
                error: (err) => console.error('Failed to send message', err),
              });
            }

            // inform recipient of the transaction via webhook URL
            await this.informRecipient(account?.userId, thirdPartyReferenceNumber, params);
            */
          }
        }
      }

      await runner.commitTransaction();
      
    }  catch (error) {
      this.logger.error(
        { ...params },
        'An error occurred while processing InstaPay Webhook - check transaction. ' + error.message,
        'Queue Service - InstaPay Webhook'
      );
      await runner.rollbackTransaction();
    }

    // await this.authenticate(params['instapayAuth']);
    // try {
    //   let isNotifyAdmin = false;
    //   let rawReference = params['referenceNumber'];
    //   let date = rawReference.slice(0, 8);
    //   let suffix = rawReference.slice(-12);
    //   let generatedReference = '10' + date + suffix;
    //   var smsData = {
    //     mobile: null,
    //     receiverMobile: null,
    //     message: '',
    //   };
    //   var receiptData = {};

    //   // fetch transaction data via third party reference number
    //   const { Result: result, TransactionDetails: transaction } =
    //     await this.databaseService.getTransactionDetails({
    //       partyReferenceNumber: generatedReference,
    //     });

    //   this.logger.verbose('Instapay Webhook Processing: ' + result);
    //   if (result) {
    //     let transactionBody = JSON.parse(transaction).transactionDetails[0];
    //     let transactionDetails =
    //       transactionBody?.otherDetails?.transactionDetails[0];
    //     let amount =
    //       transactionDetails?.instapayAmount ?? transactionDetails?.amount; // fetch amount sent to instapay
    //     let accountNumber = transactionDetails.accountNumber;
    //     let mobileNumber = transactionDetails?.mobileNumber;
    //     let receiverMobileNumber = transactionDetails?.receiverMobileNumber;
    //     let message = transactionDetails?.notifyRecipient
    //       ? transactionDetails?.messageToRecipient
    //       : null;
    //     let aggregatorReferenceNumber =
    //       transactionBody.aggregatorReferenceNumber;
    //     let transactionCode = transactionBody?.transactionCode || '20002';
    //     let code = 'basic';
    //     let transactionOutput = {
    //       batchReferenceNumber: transactionBody?.batchReferenceNumber,
    //       transactionDetails: [
    //         {
    //           transactionReferenceNumber:
    //             transactionBody?.transactionReferenceNumber,
    //           amount,
    //         },
    //       ],
    //     };

    //     // build receipt data
    //     this.logger.verbose(
    //       'Transaction Details: ' + JSON.stringify(transactionDetails),
    //     );
    //     const { UserDetails: user } =
    //       await this.databaseService.getUserDetailsByThirdpartyReference({
    //         partyReferenceNumber: generatedReference,
    //       });

    //     let email = '';
    //     let userDetails = JSON.parse(user)?.dataList;
    //     if (userDetails) {
    //       this.logger.verbose('User Details: ' + JSON.stringify(userDetails));
    //       email = userDetails[0]?.emailAddress;
    //     }

    //     let bankName = '';
    //     const { Data: bank } = await this.databaseService.getInstitution(
    //       transactionDetails?.institutionID,
    //     );

    //     if (bank?.Name) {
    //       this.logger.verbose('Bank Details: ' + JSON.stringify(bank));
    //       bankName = bank.Name;
    //     }

    //     switch (transactionCode.toLowerCase()) {
    //       case '20007':
    //         code = 'qr';
    //         break;
    //       case '110004':
    //         code = 'QCRT';
    //         break;
    //       case '110002':
    //         code = 'QP2M';
    //         break;
    //       case '60002':
    //         code = 'dbc';
    //         break;
    //       case '40002':
    //         code = 'ctm';
    //         break;
    //       case '20002-instapay':
    //         code = 'batch';
    //         break;
    //       case '20002-instapay2':
    //         code = 'bulk';
    //         break;
    //       case '70002':
    //         code = 'remittance';
    //         break;
    //       case '120002':
    //         code = 'payme';
    //         break;
    //       case '130001':
    //         code = 'crypto';
    //         break;
    //     }

    //     if (amount == parseFloat(params['amount'])) {
    //       let status = 0;
    //       if (params['status'] == 'ACTC') {
    //         status = 1;
    //         await this.successTransaction(
    //           aggregatorReferenceNumber,
    //           generatedReference,
    //           code,
    //         );

    //         // TODO: check if p2m
    //         params['accountNumber'] = accountNumber;
    //         params['referenceNumber'] = generatedReference;
    //         let ctmPayload = { ...params, transactionOutput, type: 'QP2M' };
    //         let url = this.CTM_URL + 'transaction/qr-ph/webhook/';
    //         try {
    //           const ctmResponse = await firstValueFrom(
    //             this.httpService.post(url, JSON.stringify(ctmPayload), {
    //               headers: this.AUTH_HEADER,
    //             }),
    //           );
    //           console.log('Success ctm webhook call: ', ctmResponse);
    //         } catch (error) {
    //           console.log('Webhook call issue ctm: ', error);
    //         }

    //         // process successful transaction notification
    //         smsData.message = `Your bank transfer transaction with reference number ${generatedReference} has been processed successfully.`;

    //         // append success message if present
    //         if (message) {
    //           smsData.message += ` Message: ${message}`;
    //         }

    //         if (code != 'bulk') {
    //           receiptData = {
    //             email,
    //             accountName: transactionDetails?.accountName,
    //             accountNumber: accountNumber,
    //             amount: amount,
    //             fee: transactionBody?.transactionFee ?? transactionDetails?.fee,
    //             date: params?.date,
    //             channel: 'INSTAPAY',
    //             referenceNumber: generatedReference,
    //             aggregatorReferenceNumber,
    //             bank: bankName,
    //           };
    //         }

    //         this.logger.verbose('Receipt Data: ' + JSON.stringify(receiptData));
    //       } else if (params['status'] == 'RJCT') {
    //         status = 2;
    //         await this.reverseTransaction(
    //           aggregatorReferenceNumber,
    //           generatedReference,
    //           code,
    //         );

    //         // process failed transaction notification
    //         smsData.message = `Sorry, your bank transfer transaction with reference number ${generatedReference} cannot be processed. Please try again later.`;
    //       } else {
    //         status = 3;
    //         // TODO: actually notify admin
    //         isNotifyAdmin = true;
    //         await this.manualCheckingTransaction(
    //           aggregatorReferenceNumber,
    //           generatedReference,
    //         );
    //       }

    //       if (code == 'bulk') {
    //         try {
    //           let url = this.BRANKAS_URL;
    //           let payload = {
    //             referenceNumber: aggregatorReferenceNumber,
    //             status,
    //             errorCode: params?.errorCode ?? '',
    //             amount,
    //             referenceLabel: params?.referenceLabel || '',
    //           };
    //           const brankasResponse = await firstValueFrom(
    //             this.httpService.post(url, JSON.stringify(payload), {
    //               headers: { 'content-type': 'application/json' },
    //             }),
    //           );

    //           console.log('Success webhook call: ', brankasResponse);
    //         } catch (error) {
    //           console.log('Webhook call issue: ', error);
    //         }
    //       }

    //       // fetch transaction creator
    //       const { CreatedBy: user } =
    //         await this.databaseService.getTransactionCreator({
    //           referenceNumber: generatedReference,
    //         });

    //       // fetch user config
    //       const { DataList: userConfigData, Result: result } =
    //         await this.personDatabaseService.getUserConfig({
    //           userCode: user,
    //         });

    //       // if available
    //       if (result) {
    //         try {
    //           let userConfig = JSON.parse(userConfigData)?.dataList?.[0];
    //           let userConfigDetails = userConfig?.configDetails;
    //           let urlObject = userConfigDetails.find(
    //             (item) => item.key === 'CASH_OUT_CALLBACK_URL',
    //           );
    //           let url = urlObject?.value || null;

    //           if (url) {
    //             let payload = {
    //               referenceNumber: aggregatorReferenceNumber,
    //               status,
    //               errorCode: params?.errorCode ?? '',
    //               amount,
    //               referenceLabel: params?.referenceLabel || '',
    //             };
    //             const thirdPartyResponse = await firstValueFrom(
    //               this.httpService.post(url, JSON.stringify(payload), {
    //                 headers: { 'content-type': 'application/json' },
    //               }),
    //             );

    //             this.logger.verbose(
    //               '3rd Party success webhook call: ' +
    //                 JSON.stringify(thirdPartyResponse),
    //             );
    //           } else {
    //             this.logger.verbose('No callback URL found: ' + user);
    //           }
    //         } catch (error) {
    //           this.logger.verbose(
    //             '3rd Party webhook call issue: ' + JSON.stringify(error),
    //           );
    //         }
    //       }

    //       // add separate callback to receiver for on-us transactions
    //       let bic = params?.referenceNumber.slice(8, 19);
    //       if (bic === 'TRXPPHM2XXX') {
    //         // fetch transaction receiver
    //         const { UserCode: user } =
    //           await this.databaseService.getUserByAccountNumber(accountNumber);

    //         // fetch user config
    //         const { DataList: userConfigData, Result: configResult } =
    //           await this.personDatabaseService.getUserConfig({
    //             userCode: user,
    //           });

    //         // if available
    //         if (configResult) {
    //           try {
    //             let userConfig = JSON.parse(userConfigData)?.dataList?.[0];
    //             let userConfigDetails = userConfig?.configDetails;
    //             let urlObject = userConfigDetails.find(
    //               (item) => item.key === 'CASH_IN_CALLBACK_URL',
    //             );
    //             let url = urlObject?.value || null;

    //             if (url) {
    //               let payload = {
    //                 referenceNumber: aggregatorReferenceNumber,
    //                 status,
    //                 errorCode: params?.errorCode ?? '',
    //                 amount,
    //                 referenceLabel: params?.referenceLabel || '',
    //               };
    //               const thirdPartyResponse = await firstValueFrom(
    //                 this.httpService.post(url, JSON.stringify(payload), {
    //                   headers: { 'content-type': 'application/json' },
    //                 }),
    //               );

    //               this.logger.verbose(
    //                 '3rd Party success webhook call: ' +
    //                   JSON.stringify(thirdPartyResponse),
    //               );
    //             } else {
    //               this.logger.verbose('No callback URL found: ' + user);
    //             }
    //           } catch (error) {
    //             this.logger.verbose(
    //               '3rd Party webhook call issue: ' + JSON.stringify(error),
    //             );
    //           }
    //         }
    //       }
    //     }

    //     // only set mobile number if everything is processed without issues
    //     if (!isNotifyAdmin) {
    //       smsData.mobile = mobileNumber;

    //       if (params['status'] == 'ACTC') {
    //         smsData.receiverMobile = receiverMobileNumber;
    //       }
    //     }

    //     // save inquiry data
    //     delete params.instapayAuth;
    //     delete params.isReceiving;
    //     await this.saveInquiry(generatedReference, 200, params);

    //     // finish webhook rechecking
    //     await this.databaseService.updatePendingWebhook({
    //       referenceNumber: rawReference,
    //     });
    //   } else {
    //     if (!params?.isRecheck) {
    //       // save for rechecking
    //       this.logger.verbose(`Saving webhook: ${params?.referenceNumber}`);
    //       const { Result: result } =
    //         await this.databaseService.insertPendingWebhook({
    //           ...params,
    //           isRecheck: true,
    //         });

    //       if (!result) {
    //         this.logger.error(
    //           `Error saving webhook: ${params?.referenceNumber} - ${result}`,
    //         );
    //       }
    //     }
    //   }
    // } catch (error) {
    //   console.log(error);
    // }

    // return {
    //   isProcessed: true,
    //   sms: smsData,
    //   receiptData,
    // };
  }

}