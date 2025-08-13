import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable } from "@nestjs/common";
import { MAIL_QUEUE, SEND_EMAIL, SEND_EMAIL_ATTACHMENT, SEND_OTP_EMAIL } from "../constants";
import { Logger } from "nestjs-pino";
import { ConfigService } from "@nestjs/config";
import { Job } from "bull";
import { SendgridService } from "./service/sendgrid.service";
import { SendEmailDto } from "./dto/send-email.dto";

@Injectable()
@Processor(MAIL_QUEUE)
export class MailProcessor {
  constructor(
    private readonly mailerService: SendgridService,
    private readonly configService: ConfigService,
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

  @Process({ name: SEND_OTP_EMAIL, concurrency: 1 })
  public async sendOTPViaEmail(
    job: Job<any>,
  ) {
    this.logger.debug(
      job.data,
      `Sending OTP code via email`,
      'Queue Service - Mailer'
    );

    try {
      return this.mailerService.sendOTPEmail(job.data);
    } catch {
      this.logger.error(
        job.data,
        `Failed to send OTP via email`,
      );
    }
  }

  @Process({ name: SEND_EMAIL, concurrency: 1 })
  public async sendEmail(
    job: Job<any>,
  ) {
    this.logger.debug(
      job.data,
      `Sending message via email`,
      'Queue Service - Mailer'
    );

    try {
      return this.mailerService.sendEmail(job.data);
    } catch {
      this.logger.error(
        job.data,
        `Failed to send email`,
      );
    }
  }

  @Process({ name: SEND_EMAIL_ATTACHMENT, concurrency: 1 })
  public async sendEmailAttachment(
    job: Job<any>,
  ) {
    this.logger.debug(
      job.data,
      `Sending message via email attachment`,
      'Queue Service - Mailer'
    );

    try {
      return this.mailerService.sendEmailAttachment(job.data);
    } catch {
      this.logger.error(
        job.data,
        `Failed to send email`,
      );
    }
  }

  /*
  @Process(CONFIRM_REGISTRATION)
  public async confirmRegistration(
    job: Job<{ emailAddress: string; confirmUrl: string }>,
  ) {
    this.logger.log(
      `Sending confirm registration email to '${job.data.emailAddress}'`,
    );
    try {
      return this.mailerService.sendEmail({
        emailTo: job.data.emailAddress,
        subject: 'Registration',
        content: { confirmUrl: job.data.confirmUrl },
      });
    } catch {
      this.logger.error(
        `Failed to send confirmation email to '${job.data.emailAddress}'`,
      );
    }
  }
  */
}