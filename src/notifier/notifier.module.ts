import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { NOTIFICATION_QUEUE } from "src/constants";
import { TypeOrmModule } from "@nestjs/typeorm";
import { HttpModule } from "@nestjs/axios";
import { NotificationProcessor } from "./notifier.processor";
import { NotificationService } from "./notifier.service";
import { NotificationController } from "./notifier.controller";
import { SocketService } from "./service/socket.service";
import { SocketGateway } from "./service/socket.gateway";
import { JwtModule } from "@nestjs/jwt";

@Module({
  imports: [
    BullModule.registerQueue({
      name: NOTIFICATION_QUEUE,
    }),
    TypeOrmModule.forFeature([]),
    JwtModule.register({}),
    HttpModule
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
