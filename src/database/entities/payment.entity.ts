import { Entity, Column, ManyToOne, JoinColumn, OneToOne } from 'typeorm';
import { IsOptional, Min } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { PaymentStatus, PaymentMethod } from '../../utils/enums';
import { User } from './user.entity';
import { Enrollment } from './enrollment.entity';

@Entity('payments')
export class Payment extends BaseEntityClass {
  @Column({ type: 'decimal', precision: 15, scale: 2 })
  @Min(0)
  amount: number;

  @Column({ default: 'XOF' })
  currency: string;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  status: PaymentStatus;

  @Column({
    name: 'payment_method',
    type: 'enum',
    enum: PaymentMethod,
    nullable: true,
  })
  @IsOptional()
  paymentMethod: PaymentMethod;

  @Column({ name: 'transaction_id', nullable: true })
  @IsOptional()
  transactionId: string;

  @Column({ name: 'reference_number', nullable: true })
  @IsOptional()
  referenceNumber: string;

  // Relations
  @ManyToOne(() => User, (user) => user.payments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @OneToOne(() => Enrollment, { nullable: true })
  @JoinColumn({ name: 'enrollment_id' })
  enrollment: Enrollment;
}
