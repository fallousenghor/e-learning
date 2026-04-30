import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsOptional } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { User } from './user.entity';

/**
 * AuditLog entity — tracks who did what, when, and where.
 * Required for admin oversight and compliance (RGPD).
 */
@Entity('audit_logs')
export class AuditLog extends BaseEntityClass {
  @Column({ name: 'user_id', nullable: true })
  @IsOptional()
  userId: string;

  @Column({ name: 'action' })
  action: string; // e.g., 'USER_CREATED', 'COURSE_PUBLISHED', 'PAYMENT_REFUNDED'

  @Column({ name: 'entity_type', nullable: true })
  @IsOptional()
  entityType: string; // e.g., 'User', 'Course', 'Payment'

  @Column({ name: 'entity_id', nullable: true })
  @IsOptional()
  entityId: string;

  @Column({ name: 'old_values', type: 'jsonb', nullable: true })
  @IsOptional()
  oldValues: Record<string, any>;

  @Column({ name: 'new_values', type: 'jsonb', nullable: true })
  @IsOptional()
  newValues: Record<string, any>;

  @Column({ name: 'ip_address', nullable: true })
  @IsOptional()
  ipAddress: string;

  @Column({ name: 'user_agent', nullable: true })
  @IsOptional()
  userAgent: string;

  @Column({ name: 'details', type: 'text', nullable: true })
  @IsOptional()
  details: string;

  // Relations
  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id', referencedColumnName: 'id' })
  user: User;
}
