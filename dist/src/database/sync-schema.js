"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const typeorm_1 = require("typeorm");
const dotenv = require("dotenv");
dotenv.config();
const AppDataSource = new typeorm_1.DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production'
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
    }
    catch (err) {
        console.error('❌ Error:', err);
        process.exit(1);
    }
}
syncSchema();
//# sourceMappingURL=sync-schema.js.map