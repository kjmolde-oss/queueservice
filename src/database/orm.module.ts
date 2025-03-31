import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: async () => ({
        type: 'mssql',
        replication: {
          master: {
            host: process.env.DATABASE_HOST,
            port: Number(process.env.DATABASE_PORT),
            database: process.env.DATABASE_NAME,
            username: process.env.DATABASE_USER,
            password: process.env.DATABASE_PASSWORD,
            extra: {
              pool: {
                max: 200,
                min: 30,
                idleTimeoutMillis: 15000,
                acquireTimeoutMillis: 10000,
              },
              requestTimeout: 8000,
              connectionTimeout: 5000,
              enableArithAbort: true,
              encrypt: false,
            },
          },
          slaves: [
            {
              host: process.env.READ_DATABASE_HOST,
              port: Number(process.env.READ_DATABASE_PORT),
              database: process.env.READ_DATABASE_NAME,
              username: process.env.READ_DATABASE_USER,
              password: process.env.READ_DATABASE_PASSWORD,
              extra: {
                pool: {
                  max: 150, // Adjust based on read load
                  min: 30,
                  idleTimeoutMillis: 15000,
                  acquireTimeoutMillis: 10000,
                },
                requestTimeout: 8000,
                connectionTimeout: 5000,
                enableArithAbort: true,
                encrypt: false, 
              },
            }
          ],
          canRetry: true,
          selector: 'ORDER' /* RR (Round Robin) or ORDER (First Node Available), don't use RANDOM  */
        },
        options: {
          encrypt: false,
          statement_timeout: 10000, // Max execution time per query
        },
        autoLoadEntities: true,
        logging: true,
        logger: 'file',
        synchronize: false,
        maxQueryExecutionTime: 10000, //10 seconds threshold for long running execution
        entities: [ __dirname + '/../**/*.entity.{js,ts}' ],
      }),
      dataSourceFactory: async (options) => {
        return await new DataSource(options).initialize();
      },
    }),
  ],
  exports: [],
  providers: []
})
export class OrmModule {}