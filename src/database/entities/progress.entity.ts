import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { IsOptional, Min } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { User } from './user.entity';
import { Lesson } from './lesson.entity';

@Entity('progress')
@Unique(['user', 'lesson'])
export class Progress extends BaseEntityClass {
  @Column({ default: false })
  completed: boolean;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  @IsOptional()
  completedAt: Date;

  @Column({ default: 0 })
  @Min(0)
  views: number;

  @Column({ name: 'watch_time_minutes', default: 0 })
  @Min(0)
  watchTimeMinutes: number;

  @Column({ name: 'last_position_seconds', default: 0 })
  @Min(0)
  lastPositionSeconds: number;

  // Relations
  @ManyToOne(() => User, (user) => user.progress, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Lesson, (lesson) => lesson.progress, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Lesson;
}
