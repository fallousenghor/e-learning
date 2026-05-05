import { NestFactory } from '@nestjs/core';
import { DataSource, Repository } from 'typeorm';
import { AppModule } from './src/app.module';
import { User } from './src/database/entities/user.entity';
import { hashPassword } from './src/utils/helpers';
import {
  UserRole,
  UserStatus,
  LearningMode,
} from './src/utils/enums';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  console.log('🌱 Starting database reset and admin seeding...');

  // Truncate all tables to clean existing data
  const queryRunner = dataSource.createQueryRunner();
  await queryRunner.connect();

  try {
    // Since we don't have permission to change session_replication_role on Neon,
    // we'll truncate tables individually in the correct order to avoid foreign key constraints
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
      } catch (error) {
        // Table might not exist, which is fine
        console.log(`ℹ️  Skipped table ${tableName} (may not exist): ${error.message}`);
      }
    }

    console.log('✅ All tables truncated successfully');
  } catch (error) {
    console.error('❌ Error truncating tables:', error);
    throw error;
  } finally {
    await queryRunner.release();
  }

  // Create admin user
  const userRepository = dataSource.getRepository(User);
  const adminEmail = 'fallousenghor@gmail.com';
  const adminPassword = 'admin123';

  // Check if admin already exists
  let admin = await userRepository.findOne({ where: { email: adminEmail } });
  if (admin) {
    console.log(`🔄 Admin user already exists: ${adminEmail}`);
    // Update password if needed (optional)
    const passwordHash = await hashPassword(adminPassword);
    if (admin.passwordHash !== passwordHash) {
      admin.passwordHash = passwordHash;
      await userRepository.save(admin);
      console.log('🔑 Admin password updated');
    }
  } else {
    // Create new admin user
    const passwordHash = await hashPassword(adminPassword);
    admin = userRepository.create({
      email: adminEmail,
      passwordHash,
      firstName: 'Fallou',
      lastName: 'Senghor',
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      learningMode: LearningMode.ONLINE,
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