import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { format } from 'util';
import { Logger } from 'nestjs-pino';

@Injectable()
export class TraxionSMSService {
  private SMS_USERNAME;
  private SMS_PASSWORD;
  private SMS_URL;

  constructor(
    private readonly httpService: HttpService,
    private readonly logger: Logger
  ) {
    this.SMS_USERNAME = process.env.TXN_SMS_USERNAME;
    this.SMS_PASSWORD = process.env.TXN_SMS_PASSWORD;
    this.SMS_URL = process.env.TXN_SMS_URL;
  }

  async sendSms(params) {
    this.logger.debug(
      params,
      'Actual sending of OTP via SMS',
      'Queue Service - Texter (Traxion SMS Service)'
    );
    let url = format(this.SMS_URL, this.SMS_USERNAME, this.SMS_PASSWORD);
    let data = {
      recipients: params.mobileNumber,
      message: params.message,
    };

    try {
      await firstValueFrom(this.httpService.post(url, data));
    } catch (error) {
      this.logger.error(
        { ...params, ...error },
        'Error encountered while sending OTP via Email',
        'Queue Service - Texter (Traxion SMS Service)'
      );
    }
    return true;
  }
}
