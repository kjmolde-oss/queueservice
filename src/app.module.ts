import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OrmModule } from './database/orm.module';
import { AppLoggerModule } from './logger/module';
import { BullModule } from '@nestjs/bull';
import { MailModule } from './mailer/module';
import { TaskModule } from './tasker/module';
import { TextModule } from './texter/module';
import { TwilioModule } from 'nestjs-twilio';
import { NotificationModule } from './notifier/notifier.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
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
    NotificationModule
  ],
  exports: [],
  controllers: [],
  providers: [],
})
export class AppModule {}
