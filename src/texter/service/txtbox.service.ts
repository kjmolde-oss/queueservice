import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom, lastValueFrom } from 'rxjs';
import { Logger } from 'nestjs-pino';
import { DataSource } from 'typeorm';
import { Application } from 'src/database/entities/application.entity';
import { SendEmailDto } from 'src/mailer/dto/send-email.dto';
import { SendSmsDto } from '../dto/send-otp-dto';
import { InjectDataSource } from '@nestjs/typeorm';

@Injectable()
export class TxtBoxService {
  private SMS_API_KEY;
  private SMS_URL;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
    private readonly logger: Logger,
  ) {
    this.SMS_API_KEY = process.env.TXTBOX_API_KEY;
    this.SMS_URL = process.env.TXTBOX_URL;
  }

  async sendSms(params: SendSmsDto) {
    this.logger.debug(
      params,
      'Actual sending of OTP via SMS',
      'Queue Service - Texter (TextBox Service)'
    );
    let url = this.SMS_URL;
    let apiKey = this.SMS_API_KEY;
    let application;
    if(params?.applicationId){
      application = await this.dataSource.getRepository(Application).findOne({
        where: {
          id: params.applicationId
        },
        select: {
          smsApiKey: true,
          id: true
        },
        // @ts-ignore
        useMaster: true,
      });
      
      if (application){
        if(application.smsApiKey) apiKey = application.smsApiKey; 
      }
    } 
    this.logger.debug(
      {
        apiKey,
        appId: application?.id,
        smsApiKey: application?.smsApiKey,
        ...params
      },
      'Actual sending SMS',
      'Queue Service - Texter (TextBox Service)'
    );
    let headers = {
      'X-TXTBOX-Auth': apiKey,
    };
    let data = {
      number: params.mobileNumber,
      message: params.message,
    };

    try {
      const response = await lastValueFrom(this.httpService.post(url, data, { headers }));
      this.logger.debug(
        { response },
        'Response from ' + url,
        'Queue Service - Texter (TextBox Service)'
      );
    } catch (error) {
      this.logger.error(
        { ...params, ...error },
        'Error encountered while sending OTP via SMS',
        'Queue Service - Texter (TextBox Service)'
      );
    }

    return true;
  }
}
