import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntityClass } from './base.entity';
import { User } from './user.entity';

@Entity('chat_messages')
export class ChatMessage extends BaseEntityClass {
  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'is_read', default: false })
  isRead: boolean;

  // Relations
  @ManyToOne(() => User, (user) => user.sentMessages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sender_id' })
  sender: User;

  @ManyToOne(() => User, (user) => user.receivedMessages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'recipient_id' })
  recipient: User;
}
