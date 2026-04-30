import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinColumn,
} from 'typeorm';
import { IsEnum, IsOptional, IsUrl, Min, Max } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { DomainStatus, LearningMode } from '../../utils/enums';
import { User } from './user.entity';
import { Course } from './course.entity';
import { Enrollment } from './enrollment.entity';
import { Certificate } from './certificate.entity';

@Entity('domains')
export class Domain extends BaseEntityClass {
  @Column()
  name: string;

  @Column({ unique: true })
  slug: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  description: string;

  @Column({ name: 'image_url', nullable: true })
  @IsOptional()
  @IsUrl()
  imageUrl: string;

  @Column({ name: 'duration_months', default: 6 })
  @Min(1)
  @Max(24)
  durationMonths: number;

  @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
  @IsOptional()
  @Min(0)
  price: number;

  @Column({ name: 'max_students', nullable: true })
  @IsOptional()
  @Min(1)
  maxStudents: number;

  @Column({ name: 'current_students', default: 0 })
  @Min(0)
  currentStudents: number;

  @Column({
    type: 'enum',
    enum: DomainStatus,
    default: DomainStatus.ACTIVE,
  })
  status: DomainStatus;

  @Column({ name: 'learning_mode', type: 'simple-array', default: 'ONLINE' })
  @IsOptional()
  @IsEnum(LearningMode, { each: true })
  availableLearningModes: LearningMode[];

  @Column({ name: 'prerequisites', type: 'text', nullable: true })
  @IsOptional()
  prerequisites: string;

  @Column({ name: 'target_audience', type: 'text', nullable: true })
  @IsOptional()
  targetAudience: string;

  @Column({ name: 'career_outcomes', type: 'text', nullable: true })
  @IsOptional()
  careerOutcomes: string;

  // Relations
  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'formateur_lead_id' })
  formateurLead: User;

  @ManyToMany(() => User, (user) => user.domains)
  formateurs: User[];

  @OneToMany(() => Course, (course) => course.domain)
  courses: Course[];

  @OneToMany(() => Enrollment, (enrollment) => enrollment.domain)
  enrollments: Enrollment[];

  @OneToMany(() => Certificate, (certificate) => certificate.domain)
  certificates: Certificate[];
}
