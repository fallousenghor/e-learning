import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsEnum, IsOptional, Min, Max } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { PromoCodeType } from '../../utils/enums';
import { Domain } from './domain.entity';
import { User } from './user.entity';

/**
 * PromoCode entity — discount codes for enrollments.
 */
@Entity('promo_codes')
export class PromoCode extends BaseEntityClass {
  @Column({ name: 'code', unique: true })
  code: string;

  @Column({ type: 'enum', enum: PromoCodeType })
  @IsEnum(PromoCodeType)
  type: PromoCodeType;

  @Column({ name: 'value', type: 'decimal', precision: 15, scale: 2 })
  @Min(0)
  value: number; // Percentage (0-100) or fixed amount (XOF)

  @Column({
    name: 'min_purchase',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  @IsOptional()
  @Min(0)
  minPurchase: number; // Minimum purchase amount to use this code

  @Column({ name: 'max_uses', nullable: true })
  @IsOptional()
  @Min(1)
  maxUses: number;

  @Column({ name: 'uses_count', default: 0 })
  @Min(0)
  usesCount: number;

  @Column({ name: 'max_uses_per_user', default: 1 })
  @Min(1)
  maxUsesPerUser: number;

  @Column({ name: 'starts_at', type: 'timestamp', nullable: true })
  @IsOptional()
  startsAt: Date;

  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  @IsOptional()
  expiresAt: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  description: string;

  // Relations
  @ManyToOne(() => Domain, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'domain_id' })
  domain: Domain; // null = applicable to all domains

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by_id' })
  createdBy: User;
}
