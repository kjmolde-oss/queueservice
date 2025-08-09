import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OrmModule } from './database/orm.module';
import { AppLoggerModule } from './logger/module';
import { BullModule } from '@nestjs/bull';
import { MailModule } from './mailer/module';
import { TaskModule } from './tasker/module';
import { TextModule } from './texter/module';
import { NotificationModule } from './notifier/notifier.module';
import appConfig from './config/app.config';
import { REDIS_CLIENT } from './constants';
import Redis from 'ioredis';
import { WalletModule } from './wallet/module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig]
    }),
    BullModule.forRootAsync({
      useFactory: async () => ({
        redis: {
          host: process.env.REDIS_HOST,
          port: Number(process.env.REDIS_PORT),
        },
      }),
    }),
    OrmModule,
    AppLoggerModule,
    MailModule,
    TaskModule,
    TextModule,
    NotificationModule,
    WalletModule
  ],
  exports: [ REDIS_CLIENT ],
  controllers: [],
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        const redis = new Redis({
          host: process.env.REDIS_HOST,
          port: Number(process.env.REDIS_PORT),
        });
        return redis;
      },
    },
  ],
})
export class AppModule { }
