import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsOptional, Min } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { ForumPost } from './forum-post.entity';
import { User } from './user.entity';

@Entity('forum_replies')
export class ForumReply extends BaseEntityClass {
  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'is_solution', default: false })
  isSolution: boolean;

  @Column({ default: 0 })
  @Min(0)
  upvotes: number;

  // Relations
  @ManyToOne(() => ForumPost, (post) => post.replies, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'post_id' })
  post: ForumPost;

  @ManyToOne(() => User, (user) => user.forumReplies, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
