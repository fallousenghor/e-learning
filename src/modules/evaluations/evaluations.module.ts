import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuizAttempt } from '../../database/entities/quiz-attempt.entity';
import { Submission } from '../../database/entities/submission.entity';
import { Quiz } from '../../database/entities/quiz.entity';
import { Lesson } from '../../database/entities/lesson.entity';
import { Course } from '../../database/entities/course.entity';
import { Domain } from '../../database/entities/domain.entity';
import { EvaluationsService } from './evaluations.service';
import { EvaluationsController } from './evaluations.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      QuizAttempt,
      Submission,
      Quiz,
      Lesson,
      Course,
      Domain,
    ]),
  ],
  controllers: [EvaluationsController],
  providers: [EvaluationsService],
  exports: [EvaluationsService],
})
export class EvaluationsModule {}
