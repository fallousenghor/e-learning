"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const typeorm_1 = require("typeorm");
const app_module_1 = require("./src/app.module");
const user_entity_1 = require("./src/database/entities/user.entity");
const helpers_1 = require("./src/utils/helpers");
const enums_1 = require("./src/utils/enums");
async function bootstrap() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const dataSource = app.get(typeorm_1.DataSource);
    console.log('🌱 Starting database reset and admin seeding...');
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
        const tablesToTruncate = [
            'certificates',
            'sessions',
            'enrollments',
            'lessons',
            'courses',
            'domains',
            'users',
            'notifications',
            'quiz_attempts',
            'questions',
            'quizzes',
            'payments',
            'forum_posts',
            'chat_messages',
            'submissions',
            'progress_records',
            'analytics_events',
            'evaluations',
            'promo_codes',
            'support_tickets',
            'audit_logs',
            'tasks',
            'formations',
            'reports',
            'cloudinary_media',
            'stripe_customers',
            'stripe_payments',
            'stripe_webhooks',
            'email_templates',
            'email_logs'
        ];
        for (const tableName of tablesToTruncate) {
            try {
                await queryRunner.query(`TRUNCATE TABLE "${tableName}" RESTART IDENTITY CASCADE;`);
                console.log(`🗑️  Truncated table: ${tableName}`);
            }
            catch (error) {
                console.log(`ℹ️  Skipped table ${tableName} (may not exist): ${error.message}`);
            }
        }
        console.log('✅ All tables truncated successfully');
    }
    catch (error) {
        console.error('❌ Error truncating tables:', error);
        throw error;
    }
    finally {
        await queryRunner.release();
    }
    const userRepository = dataSource.getRepository(user_entity_1.User);
    const adminEmail = 'fallousenghor@gmail.com';
    const adminPassword = 'admin123';
    let admin = await userRepository.findOne({ where: { email: adminEmail } });
    if (admin) {
        console.log(`🔄 Admin user already exists: ${adminEmail}`);
        const passwordHash = await (0, helpers_1.hashPassword)(adminPassword);
        if (admin.passwordHash !== passwordHash) {
            admin.passwordHash = passwordHash;
            await userRepository.save(admin);
            console.log('🔑 Admin password updated');
        }
    }
    else {
        const passwordHash = await (0, helpers_1.hashPassword)(adminPassword);
        admin = userRepository.create({
            email: adminEmail,
            passwordHash,
            firstName: 'Fallou',
            lastName: 'Senghor',
            role: enums_1.UserRole.ADMIN,
            status: enums_1.UserStatus.ACTIVE,
            learningMode: enums_1.LearningMode.ONLINE,
            emailVerifiedAt: new Date(),
        });
        await userRepository.save(admin);
        console.log(`✅ Admin user created: ${adminEmail}`);
    }
    console.log('\n✅ Database reset and admin seeding completed.');
    await app.close();
    process.exit(0);
}
bootstrap().catch((err) => {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map