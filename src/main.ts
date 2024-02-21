import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import serviceDataSource from './orm/datasource';
import { Logger } from 'nestjs-pino';
import { AllExceptionsFilter } from './exception/exception.filter';

async function bootstrap() {

  const host = process.env.APP_HOST ?? 'localhost';
  const port = Number(process.env.APP_PORT ?? '5020');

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

  // datasource mssql for transactions
  if (!serviceDataSource.isInitialized) {
    await serviceDataSource
    .initialize()
    .then(() => {
      app.get(Logger).log(`Data Source has been initialized.`);
    })
    .catch((err) => {
      app.get(Logger).error(`Data Source initialization error.`, err);
    })
  }

  console.log('app listening on port '+port);
  app.enableShutdownHooks();  
  app.listen();
}
bootstrap();
