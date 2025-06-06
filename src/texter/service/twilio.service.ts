import { Injectable } from '@nestjs/common';
import { TwilioService } from 'nestjs-twilio';
import { SendOtpDto, SendSmsDto } from '../dto/send-otp-dto';

@Injectable()
export class TwilioSMSService {
  public constructor(
    private readonly twilioService: TwilioService
  ) {}

  async sendSMS(params) {
    return this.twilioService.client.messages.create({
      body: params.message,
      from: '+1 415 849 3762',
      to: params.mobileNumber
    });
  }
}