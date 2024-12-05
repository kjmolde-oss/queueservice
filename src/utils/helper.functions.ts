import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { Readable } from 'stream';
import ExcelJS from 'exceljs';
import stream from 'stream';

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

export async function parseExcelFile(fileStream: stream.Readable): Promise<void> {
  try {
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.read(fileStream);

    // Iterate through sheets and rows
    workbook.eachSheet((worksheet, sheetId) => {
      console.log(`Sheet ID: ${sheetId}, Name: ${worksheet.name}`);
      worksheet.eachRow((row, rowNumber) => {
        console.log(`Row ${rowNumber}: ${row.values}`);
      });
    });
  } catch (error) {
    throw new Error(`Failed to parse Excel file: ${error.message}`);
  }
}