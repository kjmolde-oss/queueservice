import { Module } from "@nestjs/common";
import { RedisProvider } from "src/provider/redis.provider";
import { NtpService } from "./service/ntp.service";
import { RabbitProvider } from "src/provider/rabbit.provider";

@Module({
  imports: [],
  providers: [
    RedisProvider,
    RabbitProvider,
    NtpService
  ],
  exports: [
    RedisProvider,
    RabbitProvider,
    NtpService
  ],
  controllers: [],
})
export class SharedModule { }
