import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { TASK_QUEUE } from "src/constants";
import { TaskProcessor } from "./task.processor";
import { TaskService } from "./task.service";
import { TaskController } from "./task.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GCashService } from "./service/gcash.service";
import { HttpModule } from "@nestjs/axios";
import { DragonPayService } from "./service/dragonpay.service";
import { InstapayService } from "./service/instapay.service";
import { TransactionService } from "./service/transaction.service";

@Module({
  imports: [
    BullModule.registerQueue({
      name: TASK_QUEUE,
    }),
    TypeOrmModule.forFeature([]),
    HttpModule
  ],
  providers: [
    TaskProcessor, 
    TaskService, 
    GCashService,
    DragonPayService,
    InstapayService,
    TransactionService
  ],
  exports: [
    TaskService
  ],
  controllers: [
    TaskController
  ],
})
export class TaskModule {}
