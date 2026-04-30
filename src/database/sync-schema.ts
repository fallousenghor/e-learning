import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';

dotenv.config();

const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: true }
      : { rejectUnauthorized: false },
  synchronize: false,
  logging: true,
  entities: ['src/database/entities/**/*.ts'],
  migrations: ['src/database/migrations/**/*.ts'],
});

async function syncSchema() {
  try {
    await AppDataSource.initialize();
    console.error('✅ Connected to Neon database');
    await AppDataSource.synchronize();
    console.error('✅ Schema synchronized');
    await AppDataSource.destroy();
    console.error('✅ Connection closed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err);
    process.exit(1);
  }
}

syncSchema();
