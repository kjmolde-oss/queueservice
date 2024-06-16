import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { Logger } from 'nestjs-pino';

@Injectable()
export class TxtBoxService {
  private SMS_API_KEY;
  private SMS_URL;

  constructor(
    private readonly httpService: HttpService,
    private readonly logger: Logger
  ) {
    this.SMS_API_KEY = process.env.TXTBOX_API_KEY;
    this.SMS_URL = process.env.TXTBOX_URL;
  }

  async sendSms(params) {
    this.logger.debug(
      params,
      'Actual sending of OTP via SMS',
      'Queue Service - Texter (TextBox Service)'
    );
    let url = this.SMS_URL;
    let headers = {
      'X-TXTBOX-Auth': this.SMS_API_KEY,
    };
    let data = {
      number: params.mobile,
      message: params.message,
    };

    try {
      await firstValueFrom(this.httpService.post(url, data, { headers }));
    } catch (error) {
      this.logger.error(
        { ...params, ...error },
        'Error encountered while sending OTP via Email',
        'Queue Service - Texter (TextBox Service)'
      );
    }

    return true;
  }
}
