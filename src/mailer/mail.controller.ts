import { Controller } from "@nestjs/common";
import { MailService } from "./mail.service";
import { MessagePattern } from "@nestjs/microservices";

@Controller()
export class MailController {
  constructor(private readonly mailService: MailService) {}

  @MessagePattern({ cmd: 'send-confirmation-email' })
  async sendConfirmationEmail(
    emailAddress: string,
    confirmUrl: string,
  ): Promise<void> {
    return this.mailService.sendConfirmationEmail(emailAddress, confirmUrl);
  }
}