import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsOptional } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { User } from './user.entity';
import { NotificationType } from '../../utils/enums';

@Entity('notifications')
export class Notification extends BaseEntityClass {
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @Column({ name: 'title' })
  title: string;

  @Column({ name: 'message', type: 'text' })
  message: string;

  @Column({ name: 'type', type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column({ name: 'is_read', default: false })
  isRead: boolean;

  @Column({ name: 'link', nullable: true })
  @IsOptional()
  link: string;

  @Column({ name: 'metadata', type: 'jsonb', nullable: true })
  @IsOptional()
  metadata: Record<string, any>;
}
