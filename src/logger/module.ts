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
                  target  : "pino-mssql-transport",
                  options : {
                    serviceName: "TRANSACTION_SERVICE",
                    tableName: "ApplicationLogs",
                    connectionString: process.env.LOG_TO_DB_CONNECTION_STRING
                  },
                },
                {
                  level   : "debug",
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
                    translateTime: "yyyy-MM-dd'T'HH:mm:ss.l'Z'",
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