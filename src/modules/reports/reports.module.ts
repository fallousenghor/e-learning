import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import {  User } from '../../database/entities/user.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Certificate } from '../../database/entities/certificate.entity';
import { Session } from '../../database/entities/session.entity';
import { Domain } from '../../database/entities/domain.entity';
import { QuizAttempt } from '../../database/entities/quiz-attempt.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Enrollment,
      Certificate,
      Session,
      Domain,
      QuizAttempt,
    ]),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
