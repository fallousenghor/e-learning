import {
  Entity,
  Column,
  ManyToOne,
  ManyToMany,
  JoinTable,
  JoinColumn,
} from 'typeorm';
import { IsEnum, IsOptional, Min } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { SessionType } from '../../utils/enums';
import { User } from './user.entity';
import { Domain } from './domain.entity';
import { Course } from './course.entity';

@Entity('sessions')
export class Session extends BaseEntityClass {
  @Column()
  title: string;

  @Column({ type: 'text', nullable: true })
  @IsOptional()
  description: string;

  @Column({ name: 'session_type', type: 'enum', enum: SessionType })
  @IsEnum(SessionType)
  sessionType: SessionType;

  @Column({ name: 'start_at', type: 'timestamp' })
  startAt: Date;

  @Column({ name: 'end_at', type: 'timestamp' })
  endAt: Date;

  @Column({ name: 'meeting_url', nullable: true })
  @IsOptional()
  meetingUrl: string;

  @Column({ name: 'meeting_id', nullable: true })
  @IsOptional()
  meetingId: string;

  @Column({ name: 'location', nullable: true })
  @IsOptional()
  location: string;

  @Column({ name: 'max_participants', nullable: true })
  @IsOptional()
  @Min(1)
  maxParticipants: number;

  @Column({ name: 'current_participants', default: 0 })
  currentParticipants: number;

  @Column({ name: 'is_recorded', default: false })
  isRecorded: boolean;

  @Column({ name: 'recording_url', nullable: true })
  @IsOptional()
  recordingUrl: string;

  @Column({ name: 'is_online', default: true })
  isOnline: boolean;

  @ManyToOne(() => Domain, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'domain_id' })
  domain: Domain;

  @ManyToOne(() => Course, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'course_id' })
  course: Course;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'host_id' })
  host: User;

  @ManyToMany(() => User)
  @JoinTable({
    name: 'session_participants',
    joinColumn: { name: 'session_id' },
    inverseJoinColumn: { name: 'user_id' },
  })
  participants: User[];
}
