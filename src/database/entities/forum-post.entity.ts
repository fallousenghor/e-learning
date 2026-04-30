import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsOptional, Min } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { Course } from './course.entity';
import { User } from './user.entity';
import { ForumReply } from './forum-reply.entity';

@Entity('forum_posts')
export class ForumPost extends BaseEntityClass {
  @Column()
  title: string;

  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'is_pinned', default: false })
  isPinned: boolean;

  @Column({ default: 0 })
  @Min(0)
  views: number;

  // Relations
  @ManyToOne(() => Course, (course) => course.forumPosts, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => User, (user) => user.forumPosts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToMany(() => ForumReply, (reply) => reply.post, { cascade: true })
  replies: ForumReply[];
}
