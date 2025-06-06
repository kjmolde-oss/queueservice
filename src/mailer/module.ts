import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MAIL_QUEUE } from "../constants";
import { MailService } from "./mail.service";
import { MailProcessor } from "./mail.processor";
import { MailController } from "./mail.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SendgridService } from "./service/sendgrid.service";

@Module({
  imports: [
    BullModule.registerQueue({
      name: MAIL_QUEUE,
    }),
    TypeOrmModule.forFeature([]),
  ],
  providers: [
    MailProcessor, 
    MailService,
    SendgridService
  ],
  exports: [
    MailService,
    BullModule
  ],
  controllers: [
    MailController
  ],
})
export class MailModule {}