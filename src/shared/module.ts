import { Module } from "@nestjs/common";
import { RedisProvider } from "src/provider/redis.provider";
import { NtpService } from "./service/ntp.service";

@Module({
  imports: [],
  providers: [
    RedisProvider,
    NtpService
  ],
  exports: [
    RedisProvider,
    NtpService
  ],
  controllers: [],
})
export class SharedModule { }
