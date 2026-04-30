import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { IsOptional } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { SubmissionStatus } from '../../utils/enums';
import { Lesson } from './lesson.entity';
import { User } from './user.entity';

@Entity('submissions')
@Unique(['lesson', 'user'])
export class Submission extends BaseEntityClass {
  @Column({ name: 'file_url', nullable: true })
  @IsOptional()
  fileUrl: string;

  @Column({ name: 'submitted_at', type: 'timestamp', nullable: true })
  @IsOptional()
  submittedAt: Date;

  @Column({ nullable: true })
  @IsOptional()
  score: number;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  feedback: string;

  @Column({
    name: 'status',
    type: 'enum',
    enum: SubmissionStatus,
    default: SubmissionStatus.PENDING,
  })
  status: SubmissionStatus;

  @Column({ name: 'max_attempts', default: 3 })
  maxAttempts: number;

  @Column({ name: 'attempts_count', default: 0 })
  attemptsCount: number;

  // Relations
  @ManyToOne(() => Lesson, (lesson) => lesson.submissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Lesson;

  @ManyToOne(() => User, (user) => user.submissions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'graded_by' })
  gradedBy: User;

  @Column({ name: 'graded_at', type: 'timestamp', nullable: true })
  @IsOptional()
  gradedAt: Date;
}
