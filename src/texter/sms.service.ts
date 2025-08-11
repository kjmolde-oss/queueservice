import { Injectable } from "@nestjs/common";
import { Queue } from "bull";
import { SEND_OTP_SMS, SEND_SMS_MESSAGE, SMS_QUEUE } from "../constants";
import { InjectQueue } from "@nestjs/bull";
import { Logger } from "nestjs-pino";
import { SendOtpDto, SendSmsDto } from "./dto/send-otp-dto";

@Injectable()
export class SMSService {
  constructor(
    @InjectQueue(SMS_QUEUE) 
    private readonly smsQueue: Queue,
    private readonly logger: Logger
    ) {}

  public async sendOTP(sendOtpDto: SendOtpDto) {
    this.logger.debug(
      sendOtpDto,
      'Processing of OTP SMS pushed to Queue.', 
      'Queue Service - Texter'
    );
    try {
      await this.smsQueue.add(SEND_OTP_SMS, sendOtpDto), {
        priority: 1,
        removeOnComplete: {
          age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
        }
      };
    } catch (error) {
      this.logger.error(
        sendOtpDto,
        `Error queueing sending of otp code ${sendOtpDto.otpCode} to contact ${sendOtpDto.mobileNumber}`,
        'SMS Queue - Send OTP'
      );
      throw error;
    }
    return true;
  }

  public async sendSMS(sendSmsDto: SendSmsDto) {
    this.logger.debug(
      sendSmsDto,
      'Processing of SMS pushed to Queue.', 
      'Queue Service - Texter'
    );
    try {
      await this.smsQueue.add(SEND_SMS_MESSAGE, sendSmsDto, {
        priority: 1,
        removeOnComplete: {
          age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
        }
      });
    } catch (error) {
      this.logger.error(
        sendSmsDto,
        `Error queueing sending of otp code ${sendSmsDto.message} to contact ${sendSmsDto.mobileNumber}`,
        'SMS Queue - Send OTP'
      );
      throw error;
    }
    return true;
  }
}