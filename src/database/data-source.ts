import 'reflect-metadata';
import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,

  entities: ['src/api/**/entities/*.entity.ts'],
  migrations: ['src/database/migrations/*.ts'],

  synchronize: false,

  ssl: { rejectUnauthorized: false },
});

export default AppDataSource;
