import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ExcelService {
    
  async generateExcel(columns: object[], data:object[]): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    const MAX_ROWS_PER_SHEET = 1048575; // 1 less than max due to header row

    let sheetIndex = 1;
    let currentSheet = workbook.addWorksheet(`Sheet${sheetIndex}`);
    currentSheet.columns = columns;

    for (let i = 0; i < data.length; i++) {
      // If row limit is exceeded, create new sheet
      if (currentSheet.rowCount >= MAX_ROWS_PER_SHEET) {
        sheetIndex++;
        currentSheet = workbook.addWorksheet(`Sheet${sheetIndex}`);
        currentSheet.columns = columns;
      }

      currentSheet.addRow(data[i]);
    }

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
}
