import { Entity, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { TicketPriority, TicketStatus } from '../../utils/enums';
import { User } from './user.entity';
import { Domain } from './domain.entity';

/**
 * SupportTicket entity — help desk / ticketing system for apprenants.
 */
@Entity('support_tickets')
export class SupportTicket extends BaseEntityClass {
  @Column({ name: 'ticket_number', unique: true })
  ticketNumber: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'category', nullable: true })
  @IsOptional()
  category: string; // Technical, Billing, Academic, Other

  @Column({
    name: 'priority',
    type: 'enum',
    enum: TicketPriority,
    default: TicketPriority.MEDIUM,
  })
  @IsEnum(TicketPriority)
  priority: TicketPriority;

  @Column({
    name: 'status',
    type: 'enum',
    enum: TicketStatus,
    default: TicketStatus.OPEN,
  })
  @IsEnum(TicketStatus)
  status: TicketStatus;

  @Column({ name: 'resolution', type: 'text', nullable: true })
  @IsOptional()
  resolution: string;

  @Column({ name: 'resolved_at', type: 'timestamp', nullable: true })
  @IsOptional()
  resolvedAt: Date;

  // Relations
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User; // Apprenant who created the ticket

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'assigned_to_id' })
  assignedTo: User; // Formateur/Admin handling the ticket

  @ManyToOne(() => Domain, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'domain_id' })
  domain: Domain; // Related domain (optional)

  @OneToMany(() => SupportTicketMessage, (message) => message.ticket)
  messages: SupportTicketMessage[];
}

/**
 * SupportTicketMessage — conversation messages within a ticket.
 */
@Entity('support_ticket_messages')
export class SupportTicketMessage extends BaseEntityClass {
  @Column({ type: 'text' })
  content: string;

  @Column({ name: 'is_internal', default: false })
  isInternal: boolean; // Internal notes (not visible to apprenant)

  // Relations
  @ManyToOne(() => SupportTicket, (ticket) => ticket.messages, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'ticket_id' })
  ticket: SupportTicket;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'sender_id' })
  sender: User;
}
