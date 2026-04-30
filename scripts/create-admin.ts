import 'reflect-metadata';
import * as dotenv from 'dotenv';
import { DataSource } from 'typeorm';
import * as entities from '../src/database/entities';
import { User } from '../src/database/entities';
import { hashPassword } from '../src/utils/helpers';
import { LearningMode, UserRole, UserStatus } from '../src/utils/enums';

dotenv.config({ path: '.env' });

async function main() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error('DATABASE_URL is missing in backend/.env');
  }

  const dataSource = new DataSource({
    type: 'postgres',
    url: databaseUrl,
    entities: Object.values(entities),
    synchronize: false,
    ssl:
      process.env.NODE_ENV === 'production'
        ? { rejectUnauthorized: true }
        : { rejectUnauthorized: false },
  });

  await dataSource.initialize();

  try {
    const userRepository = dataSource.getRepository(User);
    const email = 'fallousenghor@gmail.com';
    const passwordHash = await hashPassword('gallas123');

    const existing = await userRepository.findOne({ where: { email } });

    if (existing) {
      await userRepository.update(existing.id, {
        firstName: existing.firstName || 'Fallou',
        lastName: existing.lastName || 'Senghor',
        passwordHash,
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        learningMode: LearningMode.ONLINE,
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
      role: UserRole.ADMIN,
      status: UserStatus.ACTIVE,
      learningMode: LearningMode.ONLINE,
      emailVerifiedAt: new Date(),
    });

    await userRepository.save(admin);
    console.log(`Admin created: ${email}`);
  } finally {
    await dataSource.destroy();
  }
}

void main().catch((error) => {
  console.error(error);
  process.exit(1);
});
