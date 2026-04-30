import { Entity, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { IsEnum, IsOptional } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { CertificateStatus, CertificateType } from '../../utils/enums';
import { User } from './user.entity';
import { Domain } from './domain.entity';
import { Enrollment } from './enrollment.entity';

@Entity('certificates')
@Unique(['certificateNumber'])
@Unique(['verificationToken'])
export class Certificate extends BaseEntityClass {
  @Column({ name: 'certificate_number', unique: true })
  certificateNumber: string;

  @Column({
    name: 'certificate_type',
    type: 'enum',
    enum: CertificateType,
    default: CertificateType.SUCCESS,
  })
  @IsEnum(CertificateType)
  type: CertificateType;

  @Column({ name: 'certificate_url', nullable: true })
  @IsOptional()
  certificateUrl: string;

  @Column({ name: 'verification_token', unique: true })
  verificationToken: string;

  @Column({ name: 'qr_code_url', nullable: true })
  @IsOptional()
  qrCodeUrl: string;

  @Column({
    name: 'issued_at',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  issuedAt: Date;

  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  @IsOptional()
  expiresAt: Date;

  @Column({
    type: 'enum',
    enum: CertificateStatus,
    default: CertificateStatus.ISSUED,
  })
  status: CertificateStatus;

  @Column({ name: 'final_score', nullable: true })
  @IsOptional()
  finalScore: number;

  @Column({ name: 'internship_validated', default: false })
  internshipValidated: boolean;

  @Column({ name: 'project_defended', default: false })
  projectDefended: boolean;

  // Relations
  @ManyToOne(() => User, (user) => user.certificates, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Domain, (domain) => domain.certificates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'domain_id' })
  domain: Domain;

  @ManyToOne(() => Enrollment, (enrollment) => enrollment.certificates, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'enrollment_id' })
  enrollment: Enrollment;
}
