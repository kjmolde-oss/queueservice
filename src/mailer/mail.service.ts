import { Injectable } from "@nestjs/common";
import { Queue } from "bull";
import { MAIL_QUEUE, SEND_EMAIL, SEND_EMAIL_ATTACHMENT, SEND_OTP_EMAIL } from "../constants";
import { InjectQueue } from "@nestjs/bull";
import { Logger } from "nestjs-pino";
import { SendEmailDto } from "./dto/send-email.dto";

@Injectable()
export class MailService {
  constructor(
    @InjectQueue(MAIL_QUEUE)
    private readonly mailQueue: Queue,
    private readonly logger: Logger
  ) { }


  public async sendOTP(sendEmailDto: SendEmailDto): Promise<void> {
    this.logger.debug(
      sendEmailDto,
      'Processing of OTP EMAIL pushed to Queue.',
      'Queue Service - Mailer'
    );
    try {
      await this.mailQueue.add(SEND_OTP_EMAIL, sendEmailDto, {
        priority: 5,
        removeOnComplete: {
          age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
        }
      });
    } catch (error) {
      this.logger.error(
        sendEmailDto,
        `Error queueing sending of otp code to contact via email`,
        'SMS Queue - Send OTP'
      );
      throw error;
    }
  }

  public async sendEmail(sendEmailDto: SendEmailDto): Promise<void> {
    this.logger.debug(
      sendEmailDto,
      'Processing of EMAIL pushed to Queue.',
      'Queue Service - Mailer'
    );
    try {
      await this.mailQueue.add(SEND_EMAIL, sendEmailDto, {
        priority: 5,
        removeOnComplete: {
          age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
        }
      });
    } catch (error) {
      this.logger.error(
        sendEmailDto,
        `Error queueing sending of email`,
        'SMS Queue - Send Email'
      );
      throw error;
    }
  }

  public async sendEmailAttachment(sendEmailDto: SendEmailDto): Promise<void> {
    this.logger.debug(
      sendEmailDto,
      'Processing of EMAIL pushed to Queue.',
      'Queue Service - Mailer'
    );
    try {
      await this.mailQueue.add(SEND_EMAIL_ATTACHMENT, sendEmailDto, {
        priority: 5,
        removeOnComplete: {
          age: parseInt(process.env.MQ_JOB_RETENTION || '86400', 10),
        }
      });
    } catch (error) {
      this.logger.error(
        sendEmailDto,
        `Error queueing sending of email attachment`,
        'SMS Queue - Send Email Attachment'
      );
      throw error;
    }
  }

  /*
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
  */
}