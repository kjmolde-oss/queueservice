import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { TASK_QUEUE } from "src/constants";
import { TaskProcessor } from "./task.processor";
import { TaskService } from "./task.service";
import { TaskController } from "./task.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BillerCategory } from "src/entities/biller.category.entity";

@Module({
  imports: [
    BullModule.registerQueue({
      name: TASK_QUEUE,
    }),
    TypeOrmModule.forFeature([
      BillerCategory
    ])
  ],
  providers: [TaskProcessor, TaskService],
  exports: [TaskService],
  controllers: [TaskController],
})
export class TaskModule {}
