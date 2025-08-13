import { Module } from "@nestjs/common";
import { RedisProvider } from "src/provider/redis.provider";

@Module({
  imports: [],
  providers: [
    RedisProvider
  ],
  exports: [
    RedisProvider
  ],
  controllers: [],
})
export class SharedModule { }
