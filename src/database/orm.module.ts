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
              host: process.env.DATABASE_HOST,
              port: Number(process.env.DATABASE_PORT),
              database: process.env.DATABASE_NAME,
              username: process.env.DATABASE_USER,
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
        maxQueryExecutionTime: 1000, //1 second threshold for long running execution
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