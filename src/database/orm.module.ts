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
                max: 100, // Maximum connections in the pool
                min: 10,  // Minimum idle connections
                idleTimeoutMillis: 30000, // Close idle connections after 30s
                acquireTimeoutMillis: 30000, // Max time to acquire a connection
              },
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
                  max: 100, // Maximum connections in the pool
                  min: 10,  // Minimum idle connections
                  idleTimeoutMillis: 30000, // Close idle connections after 30s
                  acquireTimeoutMillis: 30000, // Max time to acquire a connection
                },
              },
            }
          ]
        },
        options: {
          encrypt: false,
        },
        autoLoadEntities: true,
        logging: true,
        logger: 'file',
        synchronize: false,
        maxQueryExecutionTime: 10000, // 10 seconds threshold for long running execution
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