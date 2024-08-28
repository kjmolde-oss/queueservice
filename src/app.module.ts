import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { OrmModule } from './database/orm.module';
import { AppLoggerModule } from './logger/module';
import { BullModule } from '@nestjs/bull';
import { MailModule } from './mailer/module';
import { TaskModule } from './tasker/module';
import { TextModule } from './texter/module';
import { TwilioModule } from 'nestjs-twilio';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('redis.host'),
          port: configService.get<number>('redis.port'),
        },
      }),
    }),
    OrmModule,    
    AppLoggerModule,
    MailModule,
    TaskModule,
    TextModule
  ],
  exports: [],
  controllers: [],
  providers: [],
})
export class AppModule {}
