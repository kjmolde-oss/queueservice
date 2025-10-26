import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';
import ExcelJS from 'exceljs';
import stream from 'stream';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { GetTransactionFeeDto } from './dto/get-transaction-fee.dto';
import { TransactionFee } from 'src/database/entities/transaction.fee.entity';
import { Brackets, DataSource, EntityManager } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { Wallet } from 'src/database/entities/wallet.entity';
import * as crypto from "node-cryptojs-aes";
import { readFileSync } from "fs";
import { resolve } from "path";
import { parsePrivateKey } from 'sshpk';
import { sign } from "crypto";
import * as moment from "moment";
import { PersonMetadata } from 'src/database/entities/person.metadata.entity';


type WorksheetData = Record<string, any>[];
type ParsedExcelData = Record<string, WorksheetData>;

export function configureS3Client(region: string): S3Client {
  return new S3Client({ region });
}

export async function fetchFileFromBucket(
  s3Client: S3Client,
  bucketName: string,
  key: string
): Promise<Readable> {
  try {
    const command = new GetObjectCommand({ Bucket: bucketName, Key: key });
    const response = await s3Client.send(command);

    if (response.Body instanceof Readable) {
      return response.Body;
    } else {
      throw new Error('Unexpected response body type');
    }
  } catch (error) {
    throw new Error(`Failed to fetch file from S3: ${error.message}`);
  }
}

export async function parseExcelFromURL(fileUrl: string): Promise<ParsedExcelData> {
  try {
    const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
    const workbook = XLSX.read(response.data, { type: 'buffer' });

    const sheetsData = {};
    workbook.SheetNames.forEach(sheetName => {
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet);
      sheetsData[sheetName] = jsonData;
    });

    return sheetsData;
  } catch (error) {
    console.log(error);
    throw new Error(`Error parsing excel file: ${error.message}`);
  }

}

export async function parseExcelFile(fileStream: stream.Readable): Promise<void> {
  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.read(fileStream);

    workbook.eachSheet((worksheet, sheetId) => {
      console.log(`Sheet ID: ${sheetId}, Name: ${worksheet.name}`);
      worksheet.eachRow((row, rowNumber) => {
        console.log(`Row ${rowNumber}: ${row.values}`);
      });
    });
  } catch (error) {
    throw new Error(`Failed to parse excel file: ${error.message}`);
  }
}

export async function getCurrentBalance(manager: EntityManager, walletId: number) {
  const wallet = await manager.getRepository(Wallet).findOne({ where: { id: walletId }, select: { currentBalance: true } });
  if (!wallet) {
    throw new Error(`Wallet with ID ${walletId} not found.`);
  }
  return wallet.currentBalance ?? 0;
}

export async function numberFormat(num: number, decimals: number = 2, decimalSeparator: string = '.', thousandSeparator: string = ','): Promise<string> {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).replace('.', decimalSeparator).replace(/,/g, thousandSeparator);
}

export function moneyFormatter(num: number, decimals: number = 2, currency: string = 'PHP') {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export async function dateFormat(date: Date): Promise<string> {
  return date.toLocaleString('en-US', {
    month: 'long',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).replace(',', '');
}

export function getInstaPayAuthToken() {
  let date = moment().format('YYYYMMDD');
  let passphrase = 'INSTAPAY' + date;
  let token = null;
  try {
    const keyData = readFileSync(
      resolve(process.env.INSTAPAY_PRIVATE_KEY_PATH),
    ).toString();
    const privateKeyRaw = parsePrivateKey(keyData, 'ssh-private');
    const privateKey = privateKeyRaw.toBuffer('pkcs8');

    token = sign('SHA256', new Uint8Array(Buffer.from(passphrase)), privateKey);
  } catch (error) {
    console.log("=========", error);
  }

  return token.toString('base64');
}

export async function checkMerchantReferenceNumberTransactions(manager: EntityManager, reference: string) {
  const sql = `
    SELECT td.ID AS transactionDetails_ID
    FROM dbo.TransactionDetails td
    WHERE td.IntegratorReferenceNumber = @0 AND td.Status IN (@1, @2)
  `;
  const result = await manager.query(sql, [ reference, 0, 1 ]);
  return result.length !== 0;
}

export async function getPersonsTransactionalDetails(manager: EntityManager, account: string) {

  /* TODO: refactor */
  let accountCheck = account;

  /* initially check if the account value can be found as the member number in person metadata */
  const member = await manager.getRepository(PersonMetadata)
    .createQueryBuilder('pm')
    .innerJoin('pm.person', 'p')
    .innerJoin('p.wallets', 'w')
    .where('pm.key = :key', { key: 'MEMBER_NUMBER' })
    .andWhere('pm.value = :value', { value: account })
    .select([
      'pm.personId as personId',
      'w.accountNumber as accountNumber'
    ])
    .getRawOne();

  accountCheck = member?.accountNumber ?? accountCheck;

  /* account may be a primary email, mobile number, wallet code or account number  */
  let qb = manager.getRepository(User)
    .createQueryBuilder('u')
    .innerJoin('u.person', 'p')
    .innerJoin('p.personContacts', 'pc')
    .innerJoin('p.wallets', 'w')
    .leftJoin('p.merchants', 'm');

  if (accountCheck.length > 16) {
    qb.where('w.walletCode = :walletCode', { walletCode: accountCheck })
  } else if (accountCheck.length == 16) {
    qb.where('w.accountNumber = :accountNumber', { accountNumber: accountCheck });
  } else {
    qb.where('pc.value = :value', { value: accountCheck })
      .andWhere('pc.isPrimary = :isPrimary', { isPrimary: true });
  }
  qb.andWhere('pc.isActive = :isActive', { isActive: true });

  qb.select([
    'u.id as userId',
    'u.isActive as userActive',
    'w.id as walletId',
    'w.walletCode as walletCode',
    'w.accountNumber as accountNumber',
    'p.id as personId',
    'p.personCode as personCode',
    'p.firstName as firstName',
    'p.middleName as middleName',
    'p.lastName as lastName',
    'p.kycStatus as kycStatus',
    "CONCAT(p.firstName,' ',p.middleName,' ',p.lastName) as fullName",
    'pc.value as contactInfo',
    'm.id as merchantId',
    'm.businessName as businessName',
  ]);

  const result = await qb.getRawOne();
  // console.log(result);
  return result;
}

let OpenSslFormatter = {
  stringify(params) {
    let salt = crypto.CryptoJS.enc.Hex.parse(params.salt.toString()).toString(crypto.CryptoJS.enc.Latin1);
    let ct = params.ciphertext.toString(crypto.CryptoJS.enc.Latin1);
    return crypto.CryptoJS.enc.Latin1.parse('Salted__' + salt + ct).toString(crypto.CryptoJS.enc.Base64);
  },
  parse(str) {
    let strng = crypto.CryptoJS.enc.Base64.parse(str).toString(crypto.CryptoJS.enc.Latin1);
    let salted = strng.substr(0, 8);
    if (salted !== 'Salted__') {
      throw new Error('Error parsing salt');
    }
    let salt = strng.substr(8, 8);
    let ct = strng.substr(16);
    return crypto.CryptoJS.lib.CipherParams.create({
      ciphertext: crypto.CryptoJS.enc.Latin1.parse(ct),
      salt: crypto.CryptoJS.enc.Latin1.parse(salt)
    });
  }
};

export function aesEncrypt(input: any, passphrase: string) {
  return crypto.CryptoJS.AES.encrypt(input, passphrase, { format: OpenSslFormatter }).toString();
}

export function aesDecrypt(encrypted: any, passphrase: string) {
  return crypto.CryptoJS.AES.decrypt(encrypted, passphrase, { format: OpenSslFormatter }).toString(crypto.CryptoJS.enc.Utf8);
}

export async function getTransactionFee(dataSource: EntityManager, params: GetTransactionFeeDto): Promise<any> {
  const {
    applicationId,
    institutionId,
    transactionCodeId,
    transactionCode,
    merchantId,
    amount
  } = params;

  if (amount >= Number.MAX_SAFE_INTEGER) {
    throw new Error(`Invalid amount detected: ${amount}`);
  }

  const transactionFeeRepository = dataSource.getRepository(TransactionFee);
  // let amount = Math.round(params.amount);
  let result_object = {
    amount: amount,
    feeAmount: 0,
    totalAmount: amount,
    merchantShare: 0
  };

  if (amount <= 0) {
    throw new Error('Invalid amount detected, fee is unassignable to zero amount.');
  }

  let selections = [
    'tf.id as id',
    'tf.floor as floor',
    'tf.ceiling as ceiling',
    'tf.feeAmount as feeAmount',
    'tf.addOnFee as addOnFee',
    'tf.feeType as feeType',
    'tf.feeProcessType as feeProcessType',
    'tf.splitFeeToTraxionPay as splitFeeToTraxionPay',
    'tf.merchantShare as merchantShare',
    'tf.merchantId as merchantId',
  ];

  const lookupOptions = [
    {
      transactionCodeId: transactionCodeId,
      transactionCode: transactionCode,
      institutionId: institutionId,
      applicationId: applicationId || null,
      merchantId: merchantId || null,
    },
    {
      transactionCodeId: transactionCodeId,
      transactionCode: transactionCode,
      institutionId: institutionId,
      applicationId: applicationId || null,
    },
    {
      transactionCodeId: transactionCodeId,
      transactionCode: transactionCode,
      institutionId: institutionId,
    },
  ];

  let query: TransactionFee | null = null;

  for (const options of lookupOptions) {
    const qb = dataSource.getRepository(TransactionFee).createQueryBuilder('tf')
      .select(selections)
      .innerJoin('tf.transactionCode', 'tc')
      .where('tf.institutionId = :institutionId', { institutionId: options.institutionId });

    if (options.transactionCodeId) {
      qb.andWhere('tf.transactionCodeId = :transactionCodeId', { transactionCodeId: options.transactionCodeId });
    } else {
      qb.andWhere('tc.transactionCode = :transactionCode', { transactionCode: options.transactionCode })
    }

    if ('applicationId' in options && options?.applicationId) {
      qb.andWhere('tf.applicationId = :applicationId', {
        applicationId: options.applicationId,
      });
    }

    if ('merchantId' in options && options?.merchantId) {
      qb.andWhere('tf.merchantId = :merchantId', {
        merchantId: options.merchantId,
      });
    }

    qb.andWhere(':amount BETWEEN tf.floor AND tf.ceiling', { amount });

    query = await qb.getRawOne();

    if (query) break;
  }
  //console.log({ ...params }, 'Transaction fee details fetched.', 'Helper Function');
  if (!query) {
    throw new Error('Fee is unassignable based on the given parameters. Please check your inputs.');
  }

  let feeValue = Math.round(query.feeAmount);
  let totalAmount = Math.round(amount);
  let creditAmount = Math.round(amount);

  switch (query.feeType) {
    case 3:
      feeValue = Math.round(amount * feeValue / 10000); // percentage type plus addOnFee
      feeValue += Math.round(query.addOnFee);
      break;
    case 2:
      feeValue = Math.round(amount * feeValue / 10000); // percentage type
      break;
    case 1:
    default:
  }
  let fee = feeValue;
  if (query.splitFeeToTraxionPay) {
    // if the fee is split to TraxionPay, we need to adjust the fee value with the merchant share
    if (query.merchantShare)
      feeValue += Number(query.merchantShare);
    else
      feeValue += 0;
  }

  if (query.feeProcessType == 2) {
    creditAmount -= Math.round(feeValue);
  } else {
    totalAmount += Math.round(feeValue);
  }

  const merchantShare = query.merchantShare || query.splitFeeToTraxionPay
    ? Number(query.merchantShare) || 0
    : 0;

  return {
    amount: Math.round(creditAmount),
    feeAmount: Math.round(feeValue),
    totalAmount: Math.round(totalAmount),
    merchantShare: Math.round(merchantShare),
    fee: Math.round(fee),
    merchantId: query?.merchantId
  };
}

export const SUPPORTED_CURRENCIES = ["PHP"];

export function ctypeDigitsExtended(value) : boolean {
  if (value === null || value === undefined) return false;
  const str = String(value).trim();
  if (str.length === 0) return false;
  return /^[0-9.,]+$/.test(str);
}

export function isValidPurpose(value) {
  if (typeof value !== "string") return false;
  const allowed = ["fund transfer", "donation", "payment", "others"];
  return allowed.includes(value.trim().toLowerCase());
}