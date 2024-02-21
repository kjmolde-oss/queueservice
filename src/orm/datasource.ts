import { DataSource } from "typeorm";

const serviceDataSource = new DataSource({
  type: "mssql",
  logging: true,
  logger: 'file',
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT),
  database: process.env.DATABASE_NAME,
  username: process.env.DATABASE_USERNAME,
  password: process.env.DATABASE_PASSWORD,
  synchronize: false,
  maxQueryExecutionTime: Number(process.env.DATABASE_MAX_EXECUTION), //1 second threshold for long running execution
  entities: [__dirname + '/../**/*.entity.{js,ts}'],
  options: {
    encrypt: false,
  },
});

export default serviceDataSource;