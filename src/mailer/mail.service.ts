import { Injectable } from "@nestjs/common";
import { Queue } from "bull";
import { CONFIRM_REGISTRATION, MAIL_QUEUE } from "../constants";
import { InjectQueue } from "@nestjs/bull";
import { Logger } from "nestjs-pino";

@Injectable()
export class MailService {
  constructor(
    @InjectQueue(MAIL_QUEUE) 
    private readonly mailQueue: Queue,
    private readonly logger: Logger
    ) {}

  public async sendConfirmationEmail(
    emailAddress: string,
    confirmUrl: string,
  ): Promise<void> {
    try {
      await this.mailQueue.add(CONFIRM_REGISTRATION, {
        emailAddress,
        confirmUrl,
      });
    } catch (error) {
      this.logger.error(
        `Error queueing registration email to user ${emailAddress}`,
      );

      throw error;
    }
  }
}