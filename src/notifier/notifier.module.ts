import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { NOTIFICATION_QUEUE } from "src/constants";
import { HttpModule } from "@nestjs/axios";
import { NotificationProcessor } from "./notifier.processor";
import { NotificationService } from "./notifier.service";
import { NotificationController } from "./notifier.controller";
import { SocketService } from "./service/socket.service";
import { SocketGateway } from "./service/socket.gateway";
import { JwtModule } from "@nestjs/jwt";
import { OrmModule } from "src/database/orm.module";
import { SharedModule } from "src/shared/module";

@Module({
  imports: [
    BullModule.registerQueue({
      name: NOTIFICATION_QUEUE,
      defaultJobOptions: {
        attempts: 1,
        removeOnComplete: true,
        removeOnFail: 100000,
      },
      settings: {
        lockDuration: 15000,
      },
    }),
    JwtModule.register({}),
    OrmModule,
    HttpModule,
    SharedModule
  ],
  providers: [
    NotificationProcessor, 
    NotificationService,
    SocketService,
    SocketGateway
  ],
  exports: [
    NotificationService,
    SocketService,
    SocketGateway,
    BullModule
  ],
  controllers: [
    NotificationController
  ],
})
export class NotificationModule {}
