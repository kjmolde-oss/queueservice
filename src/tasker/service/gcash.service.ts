import { HttpService } from "@nestjs/axios";
import { Injectable } from "@nestjs/common";
import { readFileSync } from "fs";
import { parseKey, parsePrivateKey } from 'sshpk';
import { Logger } from "nestjs-pino";
import { resolve } from "path";
import { verify } from "crypto";

@Injectable()
export class GCashService {
  private CLIENT_ID;
  private CLIENT_SECRET;
  private BASE_URL;
  private MERCHANT_ID;
  private MERCHANT_NAME;
  private MERCHANT_TERMINAL_ID;
  private SUB_MERCHANT_ID;
  private PRODUCT_CODE;
  private PUBLIC_KEY_FILE;
  private PRIVATE_KEY_FILE;
  private CALLBACK_URL;
  private ERROR_URL;
  private NOTIFICATION_URL;

  constructor(
    //private readonly dbHelper: HelperFunctions,
    private readonly httpService: HttpService,
    private readonly logger: Logger,
  ) {
    this.CLIENT_ID = process.env.GC_CLIENT_ID;
    this.CLIENT_SECRET = process.env.GC_CLIENT_SECRET;
    this.BASE_URL = process.env.GC_BASE_URL;
    this.MERCHANT_ID = process.env.GC_MERCHANT_ID;
    this.MERCHANT_NAME = process.env.GC_MERCHANT_NAME;
    this.SUB_MERCHANT_ID = process.env.GC_SUB_MERCHANT_ID;
    this.MERCHANT_TERMINAL_ID = process.env.GC_MERCHANT_TERMINAL_ID;
    this.PRODUCT_CODE = process.env.GC_PRODUCT_CODE;
    this.PUBLIC_KEY_FILE = process.env.PUBLIC_KEY_FILE;
    this.PRIVATE_KEY_FILE = process.env.PRIVATE_KEY_FILE;
    this.CALLBACK_URL = process.env.COOPNET_URL + 'gcash/success';
    this.ERROR_URL = process.env.COOPNET_URL + 'gcash/error';
    this.NOTIFICATION_URL = process.env.API_URL + 'transactions/funds/cash-in/callback/gcash';
  }

  verify(signature, payload) {
    let isValid = false;
    this.logger.debug(
      { payload: payload, signature: signature },
      'Signature verification.',
      'GCash Service - Verification'
    );
    try {
      const keyData = readFileSync(
        resolve(__dirname, 'auth/' + this.PUBLIC_KEY_FILE),
      ).toString();
      const publicKeyRaw = parseKey(keyData, 'auto');
      const publicKey = publicKeyRaw.toBuffer('pkcs8');
      let data = JSON.stringify(payload);
      isValid = verify(
        'SHA256',
        Buffer.from(data),
        publicKey,
        Buffer.from(signature, 'base64'),
      );
      this.logger.debug(
        { valid: isValid },
        'Signature verification result.',
        'GCash Service - Verification'
      );
    } catch (error) {
      this.logger.error(
        { error: error },
        'Signature verification error.',
        'GCash Service - Verification'
      );
    }
    return isValid;
  }

  async processNotification(params) {
    // check if failed or successful
    let transactionId = params?.transactionId;
    let aggregatorReferenceNumber = params?.aggregatorReferenceNumber;
    let isV2 = params?.isV2;
    let requestBody = params.request.body;
    let status = 0;
    if (requestBody?.acquirementStatus === 'SUCCESS') {
      return await this.successfulTransaction(
        transactionId,
        aggregatorReferenceNumber
      );
      status = 1;
    } else if (requestBody?.acquirementStatus === 'CLOSED') {
      return await this.failedTransaction(transactionId, aggregatorReferenceNumber);
      status = 2;
    }
  }

  async successfulTransaction(transactionId: string, aggregatorRefrenceNumber: string) {
    // update transaction as successful

    // create ledger entries

    // create fees
  }

  async failedTransaction(transactionId: string, aggregatorRefrenceNumber: string) {
    // simply update the transaction as failed
  }

}