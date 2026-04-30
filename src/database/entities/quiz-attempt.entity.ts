import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsOptional } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { Quiz } from './quiz.entity';
import { User } from './user.entity';

/**
 * QuizAttempt — persists each quiz submission with answers for history & analytics.
 */
@Entity('quiz_attempts')
export class QuizAttempt extends BaseEntityClass {
  @ManyToOne(() => Quiz, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'quiz_id' })
  quiz: Quiz;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ name: 'answers', type: 'jsonb' })
  answers: Array<{
    questionId: string;
    answer: string | string[];
    isCorrect: boolean;
    points: number;
  }>;

  @Column({ name: 'score', type: 'int' })
  score: number; // Percentage 0-100

  @Column({ name: 'passed', default: false })
  passed: boolean;

  @Column({ name: 'total_points', default: 0 })
  totalPoints: number;

  @Column({ name: 'earned_points', default: 0 })
  earnedPoints: number;

  @Column({ name: 'time_spent_seconds', nullable: true })
  @IsOptional()
  timeSpentSeconds: number;

  @Column({ name: 'attempt_number', default: 1 })
  attemptNumber: number;
}
