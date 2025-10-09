import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { WALLET_QUEUE } from "src/constants";
import { TypeOrmModule } from "@nestjs/typeorm";
import { HttpModule } from "@nestjs/axios";
import { ConfigModule, ConfigService } from '@nestjs/config';
import { WalletProcessor } from "./wallet.processor";
import { WalletController } from "./wallet.controller";
import { WalletService } from "./wallet.service";
import { ClientsModule, Transport } from "@nestjs/microservices";
import { TaskModule } from "src/tasker/module";
import { RedisProvider } from "src/provider/redis.provider";
import { SharedModule } from "src/shared/module";
import { OrmModule } from "src/database/orm.module";
import { RabbitProvider } from "src/provider/rabbit.provider";

@Module({
  imports: [
    BullModule.registerQueue({
      name: WALLET_QUEUE,
      defaultJobOptions: {
        attempts: 1,
        removeOnComplete: true,
        removeOnFail: 1000000,
      },
      settings: {
        lockDuration: 15000,
      },
    }),
    OrmModule,
    HttpModule,
    SharedModule
  ],
  providers: [
    WalletProcessor,
    WalletService,
    RedisProvider
  ],
  exports: [
    WalletService,
    BullModule
  ],
  controllers: [
    WalletController
  ],
})
export class WalletModule {}
