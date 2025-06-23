import { Controller } from "@nestjs/common";
import { MailService } from "./mail.service";
import { MessagePattern } from "@nestjs/microservices";
import { Logger } from "nestjs-pino";
import { SendEmailDto } from "./dto/send-email.dto";

@Controller()
export class MailController {
  constructor(
    private readonly mailService: MailService,
    private readonly logger: Logger
  ) {}

  @MessagePattern({ cmd: 'send-otp-email' })
  async sendOTP(sendEmailDto: SendEmailDto): Promise<void> {
    this.logger.debug(
      sendEmailDto, 
      'Received request to send OTP via EMAIL.', 
      'Queue Service - Mailer'
    );
    console.log("Queue Service - Mailer: ", sendEmailDto)
    return this.mailService.sendOTP(sendEmailDto);
  }

  @MessagePattern({ cmd: 'send-email' })
  async sendEmail(sendEmailDto: SendEmailDto): Promise<void> {
    this.logger.debug(
      sendEmailDto, 
      'Received request to send EMAIL.', 
      'Queue Service - Mailer'
    );
    console.log("Queue Service - Mailer: ", sendEmailDto)
    return this.mailService.sendEmail(sendEmailDto);
  }

  
  /*
  @MessagePattern({ cmd: 'send-confirmation-email' })
  async sendConfirmationEmail(
    emailAddress: string,
    confirmUrl: string,
  ): Promise<void> {
    return this.mailService.sendConfirmationEmail(emailAddress, confirmUrl);
  }
  */
}