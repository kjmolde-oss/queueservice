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

@Module({
  imports: [
    BullModule.registerQueue({
      name: WALLET_QUEUE,
    }),
    TypeOrmModule.forFeature([]),
    HttpModule,
    TaskModule
  ],
  providers: [
    WalletProcessor,
    WalletService
  ],
  exports: [
    WalletService
  ],
  controllers: [
    WalletController
  ],
})
export class WalletModule {}
