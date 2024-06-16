import { Injectable } from "@nestjs/common";
import { Queue } from "bull";
import { SEND_OTP_SMS, SMS_QUEUE } from "../constants";
import { InjectQueue } from "@nestjs/bull";
import { Logger } from "nestjs-pino";
import { SendOtpDto } from "./dto/send-otp-dto";

@Injectable()
export class SMSService {
  constructor(
    @InjectQueue(SMS_QUEUE) 
    private readonly smsQueue: Queue,
    private readonly logger: Logger
    ) {}

  public async sendOTP(sendOtpDto: SendOtpDto): Promise<void> {
    this.logger.debug(
      sendOtpDto,
      'Processing of OTP SMS pushed to Queue.', 
      'Queue Service - Texter'
    );
    try {
      await this.smsQueue.add(SEND_OTP_SMS, sendOtpDto);
    } catch (error) {
      this.logger.error(
        sendOtpDto,
        `Error queueing sending of otp code ${sendOtpDto.otpCode} to contact ${sendOtpDto.mobileNumber}`,
        'SMS Queue - Send OTP'
      );
      throw error;
    }
  }
}