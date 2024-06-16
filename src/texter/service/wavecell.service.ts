import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { format } from 'util';

@Injectable()
export class WavecellService {
  private SMS_ACCOUNT_ID;
  private SMS_API_KEY;
  private SMS_URL;

  constructor(private readonly httpService: HttpService) {
    this.SMS_ACCOUNT_ID = process.env.WAVECELL_SUBACCOUNT_ID;
    this.SMS_API_KEY = process.env.WAVECELL_API_KEY;
    this.SMS_URL = process.env.WAVECELL_SMS_URL;
  }

  async sendSms(params) {
    let url = format(this.SMS_URL, this.SMS_ACCOUNT_ID);
    let headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${this.SMS_API_KEY}`,
    };
    let data = {
      encoding: 'AUTO',
      track: 'None',
      country: 'PH',
      destination: params.mobile,
      text: params.message,
    };

    try {
      await firstValueFrom(this.httpService.post(url, data, { headers }));
    } catch (error) {}

    return true;
  }
}
