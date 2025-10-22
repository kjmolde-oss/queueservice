import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { TASK_QUEUE, WALLET_QUEUE } from "src/constants";
import { TaskProcessor } from "./task.processor";
import { TaskService } from "./task.service";
import { TaskController } from "./task.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GCashService } from "./service/gcash.service";
import { HttpModule } from "@nestjs/axios";
import { DragonPayService } from "./service/dragonpay.service";
import { InstapayService } from "./service/instapay.service";
import { TransactionService } from "./service/transaction.service";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { UnionbankService } from "./service/unionbank.service";
import { RedisProvider } from "src/provider/redis.provider";
import { ExcelService } from "./service/excel.service";
import { MailService } from "src/mailer/mail.service";
import { MailModule } from "src/mailer/module";
import { WalletModule } from "src/wallet/module";
import { SharedModule } from "src/shared/module";
import { NotificationModule } from "src/notifier/notifier.module";
import { OrmModule } from "src/database/orm.module";
import { TraxionrightService } from "./service/traxionright.service";

@Module({
  imports: [
    BullModule.registerQueue({
      name: TASK_QUEUE,
      defaultJobOptions: {
        attempts: 1,
        removeOnComplete: true,
        removeOnFail: 100000,
      },
      settings: {
        lockDuration: 15000,
      },
    },),
    ClientsModule.register([
      {
        name: 'INTERNAL_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.APP_HOST,
          port: Number(process.env.APP_PORT)
        },
      },
    ]),
    OrmModule,
    HttpModule,
    MailModule,
    WalletModule,
    NotificationModule,
    SharedModule
  ],
  providers: [
    TaskProcessor,
    TaskService,
    GCashService,
    DragonPayService,
    InstapayService,
    TransactionService,
    UnionbankService,
    RedisProvider,
    ExcelService,
    MailService,
    TraxionrightService
  ],
  exports: [
    TaskService,
    RedisProvider
  ],
  controllers: [
    TaskController
  ],
})
export class TaskModule { }
