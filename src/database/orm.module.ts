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
          },
          slaves: [
            {
              host: process.env.READ_DATABASE_HOST,
              port: Number(process.env.READ_DATABASE_PORT),
              database: process.env.READ_DATABASE_NAME,
              username: process.env.READ_DATABASE_USER,
              password: process.env.READ_DATABASE_PASSWORD,
            },
            {
              host: process.env.READ_DATABASE2_HOST,
              port: Number(process.env.READ_DATABASE2_PORT),
              database: process.env.READ_DATABASE2_NAME,
              username: process.env.READ_DATABASE2_USER,
              password: process.env.READ_DATABASE2_PASSWORD,
            }
          ],
          canRetry: true,
          selector: 'RR' /* RR (Round Robin) or ORDER (First Node Available), don't use RANDOM  */
        },
        options: {
          encrypt: false,
          statement_timeout: 10000, // Max execution time per query
        },
        autoLoadEntities: true,
        logging: false,
        logger: 'file',
        synchronize: false,
        maxQueryExecutionTime: 30000, //30 seconds threshold for long running execution
        entities: [ __dirname + '/../**/*.entity.{js,ts}' ],
        pool: {
          max: parseInt(process.env.MAX_CONNECTION_POOL || '500', 10),
          min: parseInt(process.env.MIN_CONNECTION_POOL || '10', 10),
          idleTimeoutMillis: parseInt(process.env.IDLE_TIMEOUT_MILLIS || '30000', 10),
        },
      }),
      dataSourceFactory: async (options) => {
        return await new DataSource(options).initialize();
      },
    }),
  ],
  exports: [
    TypeOrmModule
  ],
  providers: []
})
export class OrmModule {}