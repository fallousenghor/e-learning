import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';
import { AppModule } from './src/app.module';

async function syncCounts() {
  console.log('🔄 Synchronisation des compteurs...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  try {
    // Import EnrollmentService to access sync method
    const { EnrollmentService } = await import('./src/modules/enrollments/enrollment.service');
    const enrollmentService = app.get(EnrollmentService);

    const result = await enrollmentService.syncDomainCurrentStudents();
    console.log(`✅ ${result.updated} domaine(s) mis à jour`);

  } catch (error) {
    console.error('❌ Erreur during sync:', error);
  } finally {
    await app.close();
    process.exit(0);
  }
}

syncCounts().catch(console.error);
