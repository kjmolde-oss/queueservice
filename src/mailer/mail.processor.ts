import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable } from "@nestjs/common";
import { MAIL_QUEUE, SEND_OTP_EMAIL } from "../constants";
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

  @Process(SEND_OTP_EMAIL)
  public async sendOTPViaEmail(
    job: Job<{ sendEmailDto: SendEmailDto }>,
  ) {
    this.logger.debug(
      job.data.sendEmailDto,
      `Sending OTP code via email to '${job.data.sendEmailDto.emailTo}'`,
      'Queue Service - Mailer'
    );

    try {
      return this.mailerService.sendEmail(job.data.sendEmailDto);
    } catch {
      this.logger.error(
        job.data.sendEmailDto,
        `Failed to send OTP via email to '${job.data.sendEmailDto.emailTo}'`,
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