import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { AllExceptionsFilter } from './exception/exception.filter';

async function bootstrap() {

  const host = process.env.APP_HOST ?? 'localhost';
  const port = parseInt(process.env.APP_PORT) || 5020;

  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.TCP,
      options: {
        host,
        port,
        retryAttempts: 5,
        retryDelay: 3000
      }
    }
  );
  
  app.useLogger(app.get(Logger));
  app.useGlobalFilters(new AllExceptionsFilter(app.get(Logger)));

  app.enableShutdownHooks();
  app.get(Logger).log({}, `API is ready at ${host} port ${port}.`, 'Bootstrap');
  await app.listen();
}
bootstrap();
