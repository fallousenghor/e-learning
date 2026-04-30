import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsOptional, Min } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { CourseStatus } from '../../utils/enums';
import { Domain } from './domain.entity';
import { User } from './user.entity';
import { Lesson } from './lesson.entity';
import { ForumPost } from './forum-post.entity';
import { Submission } from './submission.entity';

@Entity('courses')
export class Course extends BaseEntityClass {
  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  description: string;

  @Column({ name: 'order_index', default: 0 })
  @Min(0)
  orderIndex: number;

  @Column({
    name: 'duration_hours',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  @IsOptional()
  @Min(0)
  durationHours: number;

  @Column({
    type: 'enum',
    enum: CourseStatus,
    default: CourseStatus.DRAFT,
  })
  status: CourseStatus;

  // Relations
  @ManyToOne(() => Domain, (domain) => domain.courses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'domain_id' })
  domain: Domain;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'formateur_id' })
  formateur: User;

  @OneToMany(() => Lesson, (lesson) => lesson.course)
  lessons: Lesson[];

  @OneToMany(() => ForumPost, (post) => post.course)
  forumPosts: ForumPost[];
}
