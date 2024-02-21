import { OnQueueActive, OnQueueCompleted, OnQueueFailed, Process, Processor } from "@nestjs/bull";
import { Injectable } from "@nestjs/common";
import { CONFIRM_REGISTRATION, MAIL_QUEUE } from "../constants";
import { Logger } from "nestjs-pino";
import { MailerService } from "@nestjs-modules/mailer";
import { ConfigService } from "@nestjs/config";
import { Job } from "bull";

@Injectable()
@Processor(MAIL_QUEUE)
export class MailProcessor {
  constructor(
    private readonly mailerService: MailerService,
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

  @Process(CONFIRM_REGISTRATION)
  public async confirmRegistration(
    job: Job<{ emailAddress: string; confirmUrl: string }>,
  ) {
    this.logger.log(
      `Sending confirm registration email to '${job.data.emailAddress}'`,
    );

    try {
      return this.mailerService.sendMail({
        to: job.data.emailAddress,
        from: this.configService.get('EMAIL_ADDRESS'),
        subject: 'Registration',
        template: './registration',
        context: { confirmUrl: job.data.confirmUrl },
      });
    } catch {
      this.logger.error(
        `Failed to send confirmation email to '${job.data.emailAddress}'`,
      );
    }
  }
}