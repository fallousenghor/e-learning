import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { IsOptional, Min } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { LessonContentType, LessonStatus } from '../../utils/enums';
import { Course } from './course.entity';
import { Quiz } from './quiz.entity';
import { Submission } from './submission.entity';
import { Progress } from './progress.entity';

@Entity('lessons')
export class Lesson extends BaseEntityClass {
  @Column()
  title: string;

  @Column({ name: 'content_type', type: 'enum', enum: LessonContentType })
  contentType: LessonContentType;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  content: string; // HTML enriched content or JSON

  @Column({ name: 'video_url', nullable: true })
  @IsOptional()
  videoUrl: string; // Vimeo/YouTube URL or embed ID

  @Column({ name: 'live_session_url', nullable: true })
  @IsOptional()
  liveSessionUrl: string; // Jitsi/Zoom URL for live sessions

  @Column({ name: 'presentiel_location', nullable: true })
  @IsOptional()
  presentielLocation: string; // Physical location for in-person sessions

  @Column({ name: 'duration_minutes', nullable: true })
  @IsOptional()
  @Min(1)
  durationMinutes: number;

  @Column({ name: 'order_index', default: 0 })
  @Min(0)
  orderIndex: number;

  @Column({
    type: 'enum',
    enum: LessonStatus,
    default: LessonStatus.DRAFT,
  })
  status: LessonStatus;

  @Column({ name: 'published_at', type: 'timestamp', nullable: true })
  @IsOptional()
  publishedAt: Date | null;

  @Column({ name: 'scheduled_at', type: 'timestamp', nullable: true })
  @IsOptional()
  scheduledAt: Date; // For live sessions or in-person sessions

  @Column({ name: 'deadline', type: 'timestamp', nullable: true })
  @IsOptional()
  deadline: Date; // For assignments

  @Column({ name: 'is_locked', default: false })
  isLocked: boolean; // Locked until previous lessons are completed

  @Column({ name: 'unlock_after_lesson_id', nullable: true })
  @IsOptional()
  unlockAfterLessonId: string; // Sequential unlocking

  @Column({ name: 'view_count', default: 0 })
  viewCount: number;

  @Column({ name: 'attachment_urls', type: 'simple-array', nullable: true })
  @IsOptional()
  attachmentUrls: string[];

  // Relations
  @ManyToOne(() => Course, (course) => course.lessons, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @OneToOne(() => Quiz, (quiz) => quiz.lesson, { cascade: true })
  quiz: Quiz;

  @OneToMany(() => Submission, (submission) => submission.lesson)
  submissions: Submission[];

  @OneToMany(() => Progress, (progress) => progress.lesson)
  progress: Progress[];
}
