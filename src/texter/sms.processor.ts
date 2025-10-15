import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable } from "@nestjs/common";
import { SEND_OTP_SMS, SEND_SMS_MESSAGE, SMS_QUEUE } from "../constants";
import { Logger } from "nestjs-pino";
import { ConfigService } from "@nestjs/config";
import { Job } from "bull";
import { TraxionSMSService } from "./service/traxionsms.service";
import { WavecellService } from "./service/wavecell.service";
import { TxtBoxService } from "./service/txtbox.service";
import { SendOtpDto, SendSmsDto } from "./dto/send-otp-dto";
import { TwilioSMSService } from "./service/twilio.service";
import { APPLICATION_NAME, ApplicationsEnum } from "src/utils/enum/applications.enum";

@Injectable()
@Processor(SMS_QUEUE)
export class SMSProcessor {
  constructor(
    private readonly traxionSmsService: TraxionSMSService,
    private readonly wavecellService: WavecellService,
    private readonly txtBoxService: TxtBoxService,
    private readonly configService: ConfigService,
    private readonly twilioSMSService: TwilioSMSService,
    private readonly logger: Logger
  ) {}

  @OnQueueActive()
  public onActive(job: Job) {
    this.logger.debug(`Processing job ${job.id} of type ${job.name}`);
  }

  @OnQueueCompleted()
  public onComplete(job: Job) {
    this.logger.debug(`Completed job ${job.id} of type ${job.name}`);
  }

  @OnQueueFailed()
  public onError(job: Job<any>, error: any) {
    this.logger.error(
      `Failed job ${job.id} of type ${job.name}: ${error.message}`,
      error.stack,
    );
  }

  @Process({ name: SEND_SMS_MESSAGE, concurrency: 1 })
  public async sendSMSMessage(
    job: Job<any>,
  ) {
    const data = job.data;
    this.logger.  debug(
      data, 
      `Sending SMS message`,
      'Queue Service - Texter'
    );

    try {
      return this.sendSmsMessage(data);
    } catch {
      this.logger.error(
        `Failed to sending SMS message'`,
      );
    }
  }

  @Process({ name: SEND_OTP_SMS, concurrency: 1 })
  public async sendOTP(
    job: Job<any>,
  ) {
    const data = job.data;
    this.logger.  debug(
      data, 
      `Sending OTP code`,
      'Queue Service - Texter'
    );

    try {
      return this.sendOtpSms(data);
    } catch {
      this.logger.error(
        `Failed to send OTP code ${job.data.sendOtpDto.otpCode} to contact '${job.data.sendOtpDto.mobileNumber}'`,
      );
    }
  }

  async sendOtpSms(sendOtpDto: SendOtpDto) {
    let appName = APPLICATION_NAME[sendOtpDto?.applicationId] ?? 'Traxionpay';
 
    this.logger.debug(
      {
        appName,
        dataType: typeof sendOtpDto?.applicationId,
        ...sendOtpDto
      },
      'Send OTP SMS',
      'Queue Service - sendOtpSms'
    );
    let message = `Your ${appName} OTP is: ` + sendOtpDto.otpCode;
    if(sendOtpDto?.applicationId == ApplicationsEnum.PSSLAI) {
      message = `Your One-Time PIN (OTP) is ${sendOtpDto.otpCode} please enter within 5 minutes. Do not share this with anyone. Call PSSLAI at (02)87052100 if you did not request for an OTP.`
    }
    
    let data = {
      mobileNumber: sendOtpDto.mobileNumber,
      applicationId: sendOtpDto?.applicationId,
      message, 
    };

    this.sendSms(data);
  }

  async sendSmsMessage(sendSmsDto: SendSmsDto) {
    this.sendSms(sendSmsDto);
  }

  async sendSms(sendSmsDto: SendSmsDto) {
    let provider = process.env.SMS_PROVIDER;
    let message = sendSmsDto.message;
    let data = {
      mobileNumber: sendSmsDto.mobileNumber,
      applicationId: sendSmsDto.applicationId,
      message,
    };
    this.logger.debug(
      sendSmsDto,
      'Actual sending of SMS',
      'Queue Service - Texter'
    );
    
    if (provider == 'TXTBOX') {
      this.txtBoxService.sendSms(data);
    } else if (provider == 'TWILIO') {
      this.twilioSMSService.sendSMS(data);
    } else {
      this.traxionSmsService.sendSms(data);
    }
    
  }
}