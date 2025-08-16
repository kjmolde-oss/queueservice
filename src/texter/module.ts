import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { SMS_QUEUE } from "src/constants";
import { TypeOrmModule } from "@nestjs/typeorm";
import { HttpModule } from "@nestjs/axios";
import { SMSProcessor } from "./sms.processor";
import { SMSService } from "./sms.service";
import { TxtBoxService } from "./service/txtbox.service";
import { TraxionSMSService } from "./service/traxionsms.service";
import { WavecellService } from "./service/wavecell.service";
import { SMSController } from "./sms.controller";
import { TwilioSMSService } from "./service/twilio.service";
import { TwilioModule, TwilioService } from "nestjs-twilio";
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OrmModule } from "src/database/orm.module";

@Module({
  imports: [
    BullModule.registerQueue({
      name: SMS_QUEUE,
      defaultJobOptions: {
        attempts: 1,
        removeOnComplete: true,
        removeOnFail: false,
      },
      settings: {
        lockDuration: 15000,
      },
    }),
    OrmModule,
    HttpModule,
    TwilioModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (cfg: ConfigService) => ({
        accountSid: cfg.get('twilio.accountsid'),
        authToken: cfg.get('twilio.authtoken'),
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [
    SMSProcessor, 
    SMSService, 
    TxtBoxService,
    TraxionSMSService,
    WavecellService,
    TwilioSMSService
  ],
  exports: [
    SMSService
  ],
  controllers: [
    SMSController
  ],
})
export class TextModule {}
