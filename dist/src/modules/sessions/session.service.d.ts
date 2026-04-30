import { Repository } from 'typeorm';
import { Session } from '../../database/entities/session.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Course } from '../../database/entities/course.entity';
import { SessionType } from '../../utils/enums';
import { SessionItemDto } from './dto/session-item.dto';
import { NotificationService } from '../notifications/notification.service';
export interface CreateSessionDto {
    title: string;
    description?: string;
    sessionType: SessionType;
    startAt: Date;
    endAt: Date;
    meetingUrl?: string;
    meetingId?: string;
    location?: string;
    maxParticipants?: number;
    isOnline: boolean;
    domainId?: string;
    courseId?: string;
    hostId?: string;
}
export interface UpdateSessionDto {
    title?: string;
    description?: string;
    sessionType?: SessionType;
    startAt?: Date;
    endAt?: Date;
    meetingUrl?: string;
    meetingId?: string;
    location?: string;
    maxParticipants?: number;
    isOnline?: boolean;
    recordingUrl?: string;
}
export interface CreateSessionFrontendDto {
    title: string;
    description?: string;
    sessionType: SessionType;
    date: string;
    time: string;
    durationMinutes: number;
    meetingUrl?: string;
    location?: string;
    maxParticipants?: number;
    isOnline?: boolean;
    domainId?: string;
    courseId?: string;
    hostId?: string;
}
export declare class SessionService {
    private sessionRepository;
    private enrollmentRepository;
    private courseRepository;
    private notificationService;
    constructor(sessionRepository: Repository<Session>, enrollmentRepository: Repository<Enrollment>, courseRepository: Repository<Course>, notificationService: NotificationService);
    create(dto: CreateSessionDto): Promise<Session>;
    createFromFrontend(dto: CreateSessionFrontendDto): Promise<SessionItemDto>;
    findAll(page?: number, limit?: number, type?: SessionType): Promise<{
        sessions: SessionItemDto[];
        total: number;
    }>;
    findOne(id: string): Promise<Session>;
    update(id: string, dto: UpdateSessionDto): Promise<Session>;
    remove(id: string): Promise<void>;
    findByDomain(domainId: string): Promise<SessionItemDto[]>;
    findByCourse(courseId: string): Promise<Session[]>;
    upcoming(limit?: number): Promise<SessionItemDto[]>;
    private transformToItem;
    registerParticipant(sessionId: string, userId: string): Promise<void>;
    removeParticipant(sessionId: string, userId: string): Promise<void>;
    private notifyLearners;
}
