import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';
import ExcelJS from 'exceljs';
import stream from 'stream';
import axios from 'axios';
import * as XLSX from 'xlsx';
import { GetTransactionFeeDto } from './dto/get-transaction-fee.dto';
import { TransactionFee } from 'src/database/entities/transaction.fee.entity';
import { Brackets, EntityManager } from 'typeorm';
import { User } from 'src/database/entities/user.entity';
import { Wallet } from 'src/database/entities/wallet.entity';
import * as crypto from "node-cryptojs-aes";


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
  const wallet = await manager.getRepository(Wallet).findOneBy({ id: walletId });
  return wallet?.currentBalance;
}

export async function numberFormat(num: number, decimals: number = 2, decimalSeparator: string = '.', thousandSeparator: string = ','): Promise<string> {
  return num.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
  }).replace('.', decimalSeparator).replace(/,/g, thousandSeparator);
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

export async function getPersonsTransactionalDetails(manager: EntityManager, account: string) {
    /* account may be a primary email, mobile number, wallet code or account number  */
    return await manager.getRepository(User)
      .createQueryBuilder('u')
      .innerJoin('u.person', 'p')
      .leftJoin('p.personContacts', 'pc')
      .leftJoin('p.wallets', 'w')
      .where('w.walletCode = :walletCode', { walletCode: account })
      .orWhere('w.accountNumber = :accountNumber', { accountNumber: account })
      .orWhere(
        new Brackets((qb) => {
          qb.where('pc.value = :value', { value: account })
            .andWhere('pc.isActive = :isActive', { isActive: true })
            .andWhere('pc.isPrimary = :isPrimary', { isPrimary: true })
        })
      )
      .select([
        'u.id as userId',
        'w.id as walletId',
        'w.walletCode as walletCode',
        'w.accountNumber as accountNumber',
        'p.id as personId',
        'p.personCode as personCode',
        'p.firstName as firstName',
        'p.middleName as middleName',
        'p.lastName as lastName',
        "CONCAT(p.firstName,' ',p.middleName,' ',p.lastName) as fullName",
        'pc.value as contactInfo'
      ])
      .getRawOne();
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

export const SUPPORTED_CURRENCIES = [ "PHP" ];