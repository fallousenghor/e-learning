import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { IsEnum, IsOptional, Min, Max } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import {
  EnrollmentStatus,
  EnrollmentType,
  PaymentStatus,
  LearningMode,
} from '../../utils/enums';
import { User } from './user.entity';
import { Domain } from './domain.entity';
import { Certificate } from './certificate.entity';

@Entity('enrollments')
export class Enrollment extends BaseEntityClass {
  @Column({
    name: 'enrollment_type',
    type: 'enum',
    enum: EnrollmentType,
    default: EnrollmentType.ONLINE_ONLY,
  })
  @IsEnum(EnrollmentType)
  enrollmentType: EnrollmentType;

  @Column({
    name: 'learning_mode',
    type: 'enum',
    enum: LearningMode,
    default: LearningMode.ONLINE,
  })
  @IsEnum(LearningMode)
  learningMode: LearningMode;

  @Column({
    name: 'enrollment_date',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  enrollmentDate: Date;

  @Column({ name: 'start_date', type: 'timestamp', nullable: true })
  @IsOptional()
  startDate: Date;

  @Column({ name: 'end_date', type: 'timestamp', nullable: true })
  @IsOptional()
  endDate: Date;

  @Column({ name: 'expected_end_date', type: 'timestamp', nullable: true })
  @IsOptional()
  expectedEndDate: Date;

  @Column({
    type: 'enum',
    enum: EnrollmentStatus,
    default: EnrollmentStatus.PENDING_PAYMENT,
  })
  status: EnrollmentStatus;

  @Column({ type: 'int', default: 0 })
  @Min(0)
  @Max(100)
  progress: number;

  @Column({
    name: 'payment_status',
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
  })
  paymentStatus: PaymentStatus;

  @Column({ name: 'payment_id', nullable: true })
  @IsOptional()
  paymentId: string;

  @Column({ name: 'promo_code', nullable: true })
  @IsOptional()
  promoCode: string;

  @Column({
    name: 'discount_amount',
    type: 'decimal',
    precision: 15,
    scale: 2,
    nullable: true,
  })
  @IsOptional()
  @Min(0)
  discountAmount: number;

  @Column({ name: 'certificate_issued', default: false })
  certificateIssued: boolean;

  @Column({ name: 'graduation_date', type: 'timestamp', nullable: true })
  @IsOptional()
  graduationDate: Date;

  @Column({ name: 'internship_validated', default: false })
  internshipValidated: boolean;

  @Column({ name: 'final_project_defended', default: false })
  finalProjectDefended: boolean;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  notes: string;

  // Relations
  @ManyToOne(() => User, (user) => user.enrollments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Domain, (domain) => domain.enrollments, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'domain_id' })
  domain: Domain;

  @OneToMany(() => Certificate, (certificate) => certificate.enrollment)
  certificates: Certificate[];
}
