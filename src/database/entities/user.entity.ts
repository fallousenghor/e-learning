import {
  Entity,
  Column,
  OneToMany,
  ManyToMany,
  JoinTable,
  JoinColumn,
} from 'typeorm';
import { IsEmail, IsEnum, IsOptional, IsPhoneNumber } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import {
  UserRole,
  UserStatus,
  AcademicLevel,
  ProfessionalSector,
  LearningMode,
} from '../../utils/enums';
import { Domain } from './domain.entity';
import { Enrollment } from './enrollment.entity';
import { Course } from './course.entity';
import { Submission } from './submission.entity';
import { Progress } from './progress.entity';
import { Certificate } from './certificate.entity';
import { Payment } from './payment.entity';
import { ForumPost } from './forum-post.entity';
import { ForumReply } from './forum-reply.entity';
import { ChatMessage } from './chat-message.entity';

@Entity('users')
export class User extends BaseEntityClass {
  @Column({ unique: true })
  @IsEmail()
  email: string;

  @Column({ name: 'password_hash', select: false })
  passwordHash: string;

  @Column({ name: 'first_name', nullable: true })
  firstName: string;

  @Column({ name: 'last_name', nullable: true })
  lastName: string;

  @Column({ nullable: true })
  @IsOptional()
  @IsPhoneNumber('SN')
  phone: string;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.APPRENANT,
  })
  role: UserRole;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.INACTIVE,
  })
  status: UserStatus;

  @Column({ name: 'last_login', nullable: true })
  lastLogin: Date;

  @Column({ name: 'refresh_token', nullable: true, select: false })
  refreshToken: string;

  @Column({ name: 'reset_token', nullable: true, select: false })
  resetToken: string;

  @Column({ name: 'reset_token_expires', nullable: true, select: false })
  resetTokenExpires: Date;

  // Champs spécifiques école hybride (XAM XAM Elite)
  @Column({
    name: 'academic_level',
    type: 'enum',
    enum: AcademicLevel,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(AcademicLevel)
  academicLevel: AcademicLevel;

  @Column({
    name: 'professional_sector',
    type: 'enum',
    enum: ProfessionalSector,
    nullable: true,
  })
  @IsOptional()
  @IsEnum(ProfessionalSector)
  professionalSector: ProfessionalSector;

  @Column({
    name: 'learning_mode',
    type: 'enum',
    enum: LearningMode,
    default: LearningMode.ONLINE,
  })
  @IsEnum(LearningMode)
  learningMode: LearningMode;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  bio: string;

  @Column({ nullable: true })
  @IsOptional()
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  @IsOptional()
  country: string;

  @Column({ name: 'emergency_contact', nullable: true })
  @IsOptional()
  emergencyContact: string;

  @Column({ name: 'email_verified_at', type: 'timestamp', nullable: true })
  emailVerifiedAt: Date;

  @Column({ name: 'terms_accepted_at', type: 'timestamp', nullable: true })
  termsAcceptedAt: Date;

  // Relations
  @ManyToMany(() => Domain, (domain) => domain.formateurs)
  @JoinTable({
    name: 'user_domains',
    joinColumn: { name: 'user_id' },
    inverseJoinColumn: { name: 'domain_id' },
  })
  domains: Domain[];

  @OneToMany(() => Enrollment, (enrollment) => enrollment.user)
  enrollments: Enrollment[];

  @OneToMany(() => Course, (course) => course.formateur)
  courses: Course[];

  @OneToMany(() => Submission, (submission) => submission.user)
  submissions: Submission[];

  @OneToMany(() => Submission, (submission) => submission.gradedBy)
  gradedSubmissions: Submission[];

  @OneToMany(() => Progress, (progress) => progress.user)
  progress: Progress[];

  @OneToMany(() => Certificate, (certificate) => certificate.user)
  certificates: Certificate[];

  @OneToMany(() => Payment, (payment) => payment.user)
  payments: Payment[];

  @OneToMany(() => ForumPost, (post) => post.user)
  forumPosts: ForumPost[];

  @OneToMany(() => ForumReply, (reply) => reply.user)
  forumReplies: ForumReply[];

  @OneToMany(() => ChatMessage, (message) => message.sender)
  sentMessages: ChatMessage[];

  @OneToMany(() => ChatMessage, (message) => message.recipient)
  receivedMessages: ChatMessage[];

  // Helper methods
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }
}
