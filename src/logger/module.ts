import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { LoggerModule } from "nestjs-pino";
import { v4 as uuidv4 } from 'uuid';
import pino from "pino";

const defaultOpts = {
  singleLine: true,
  mkdir: true,
  prettyPrint: true,
};

@Module({
  imports: [
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        return {
          pinoHttp: {
            level: 'debug',
            timestamp: pino.stdTimeFunctions.isoTime,
            genReqId: (request) => request.id || uuidv4(),
            redact: ['request.headers.authorization'],
            quietReqLogger: true,
            transport : {
              targets: [
                {
                  level   : "debug",
                  target  : "pino-postgresql-transport",
                  options : {
                    serviceName: "QUEUE_SERVICE",
                    tableName: "ApplicationLogs",
                    connection: {
                      host: process.env.LOG_DATABASE_HOST,
                      port: process.env.LOG_DATABASE_PORT,
                      user: process.env.LOG_DATABASE_USER,
                      password: process.env.LOG_DATABASE_PASSWORD,
                      database: process.env.LOG_DATABASE_NAME,
                    }
                  },
                },
                {
                  level   : process.env.DISK_LOGGING_THRESHOLD || 'error',
                  target  : "pino/file",
                  options : {
                    ...defaultOpts,
                    destination : "./logs/debug.log",
                  },
                },
                {
                  level   : "error",
                  target  : "google-chat-transport",
                  options : {
                    webhookUrl: process.env.GOOGLE_CHAT_SPACES_WEBHOOK_URL,
                    verbose: true
                  },
                },
                {
                  target: 'pino-pretty', // console
                  options: {
                    colorize: true,
                    singleLine: true,
                    levelFirst: false,
                    translateTime: "SYS:yyyy-mm-dd'T'HH:MM:ss.l +0800",
                    messageFormat: "{req.headers.x-correlation-id} [{context}] {responseTime} {msg}",
                    ignore: "pid,hostname,context,req,res,responseTime",
                    errorLikeObjectKeys: ['err', 'error']
                  }
                }
              ],
            },
          },
        };
      },
    }),
  ],
})
export class AppLoggerModule {}

/**
 * 
npm i @sentry/node pino-sentry-transport  
  target: 'pino-sentry-transport',
  options: {
    sentry: {
      dsn: 'https://******@sentry.io/12345',
    }
  }
 */