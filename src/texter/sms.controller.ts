import { Controller } from "@nestjs/common";
import { MessagePattern } from "@nestjs/microservices";
import { SMSService } from "./sms.service";
import { Logger } from "nestjs-pino";
import { SendOtpDto } from "./dto/send-otp-dto";

@Controller()
export class SMSController {
  constructor(
    private readonly smsService: SMSService,
    private readonly logger: Logger
  ) {}

  @MessagePattern({ cmd: 'send-otp-sms' })
  async sendOTP(sendOtpDto: SendOtpDto): Promise<void> {
    this.logger.debug(
      sendOtpDto, 
      'Received request to send OTP via SMS.', 
      'Queue Service - Texter'
    );
    return this.smsService.sendOTP(sendOtpDto);
  }
}