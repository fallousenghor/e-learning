"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const dotenv = require("dotenv");
const typeorm_1 = require("typeorm");
const entities = require("../src/database/entities");
const entities_1 = require("../src/database/entities");
const helpers_1 = require("../src/utils/helpers");
const enums_1 = require("../src/utils/enums");
dotenv.config({ path: '.env' });
async function main() {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) {
        throw new Error('DATABASE_URL is missing in backend/.env');
    }
    const dataSource = new typeorm_1.DataSource({
        type: 'postgres',
        url: databaseUrl,
        entities: Object.values(entities),
        synchronize: false,
        ssl: process.env.NODE_ENV === 'production'
            ? { rejectUnauthorized: true }
            : { rejectUnauthorized: false },
    });
    await dataSource.initialize();
    try {
        const userRepository = dataSource.getRepository(entities_1.User);
        const email = 'fallousenghor@gmail.com';
        const passwordHash = await (0, helpers_1.hashPassword)('gallas123');
        const existing = await userRepository.findOne({ where: { email } });
        if (existing) {
            await userRepository.update(existing.id, {
                firstName: existing.firstName || 'Fallou',
                lastName: existing.lastName || 'Senghor',
                passwordHash,
                role: enums_1.UserRole.ADMIN,
                status: enums_1.UserStatus.ACTIVE,
                learningMode: enums_1.LearningMode.ONLINE,
                emailVerifiedAt: new Date(),
            });
            console.log(`Admin updated: ${email}`);
            return;
        }
        const admin = userRepository.create({
            email,
            passwordHash,
            firstName: 'Fallou',
            lastName: 'Senghor',
            role: enums_1.UserRole.ADMIN,
            status: enums_1.UserStatus.ACTIVE,
            learningMode: enums_1.LearningMode.ONLINE,
            emailVerifiedAt: new Date(),
        });
        await userRepository.save(admin);
        console.log(`Admin created: ${email}`);
    }
    finally {
        await dataSource.destroy();
    }
}
void main().catch((error) => {
    console.error(error);
    process.exit(1);
});
//# sourceMappingURL=create-admin.js.map