import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
        type: 'mssql',
        replication: {
          master: {
            host: process.env.DATABASE_HOST,
            port: Number(process.env.DATABASE_PORT),
            database: process.env.DATABASE_NAME,
            username: process.env.DATABASE_USERNAME,
            password: process.env.DATABASE_PASSWORD,
          },
          slaves: [
            {
              host: process.env.DATABASE_HOST,
              port: Number(process.env.DATABASE_PORT),
              database: process.env.DATABASE_NAME,
              username: process.env.DATABASE_USERNAME,
              password: process.env.DATABASE_PASSWORD,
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
        maxQueryExecutionTime: Number(process.env.DATABASE_MAX_EXECUTION), //1 second threshold for long running execution
        entities: [__dirname + '/../**/*.entity.{js,ts}'],
    }),
  ],
})
export class OrmModule { }