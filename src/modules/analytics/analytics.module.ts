import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Payment } from '../../database/entities/payment.entity';
import { User } from '../../database/entities/user.entity';
import { Domain } from '../../database/entities/domain.entity';
import { Course } from '../../database/entities/course.entity';
import { Lesson } from '../../database/entities/lesson.entity';
import { Progress } from '../../database/entities/progress.entity';
import { Submission } from '../../database/entities/submission.entity';
import { Certificate } from '../../database/entities/certificate.entity';
import { Quiz } from '../../database/entities/quiz.entity';
import { ForumPost } from '../../database/entities/forum-post.entity';
import { AnalyticsService } from './analytics.service';
import { AnalyticsController } from './analytics.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Enrollment,
      Payment,
      User,
      Domain,
      Course,
      Lesson,
      Progress,
      Submission,
      Certificate,
      Quiz,
      ForumPost,
    ]),
  ],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
