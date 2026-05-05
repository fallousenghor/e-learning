import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { Session } from '../../database/entities/session.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Course } from '../../database/entities/course.entity';
import { SessionType } from '../../utils/enums';
import { SessionItemDto } from './dto/session-item.dto';
import { NotificationService } from '../notifications/notification.service';
import { NotificationType } from '../../utils/enums';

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

@Injectable()
export class SessionService {
  constructor(
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    private notificationService: NotificationService,
  ) {}

  async create(dto: CreateSessionDto): Promise<Session> {
    if (new Date(dto.endAt) <= new Date(dto.startAt)) {
      throw new BadRequestException('endAt must be after startAt');
    }

    const session = this.sessionRepository.create({
      title: dto.title,
      description: dto.description,
      sessionType: dto.sessionType,
      startAt: new Date(dto.startAt),
      endAt: new Date(dto.endAt),
      meetingUrl: dto.meetingUrl,
      meetingId: dto.meetingId,
      location: dto.location,
      maxParticipants: dto.maxParticipants,
      isOnline: dto.isOnline,
      ...(dto.domainId && { domain: { id: dto.domainId } }),
      ...(dto.courseId && { course: { id: dto.courseId } }),
      ...(dto.hostId && { host: { id: dto.hostId } }),
    });

    return this.sessionRepository.save(session);
  }

  async createFromFrontend(
    dto: CreateSessionFrontendDto,
  ): Promise<SessionItemDto> {
    const startAt = new Date(`${dto.date}T${dto.time}:00`);
    const endAt = new Date(startAt.getTime() + dto.durationMinutes * 60 * 1000);
    const session = await this.create({
      title: dto.title,
      description: dto.description,
      sessionType: dto.sessionType,
      startAt,
      endAt,
      meetingUrl: dto.meetingUrl,
      location: dto.location,
      maxParticipants: dto.maxParticipants,
      isOnline: dto.isOnline ?? true,
      domainId: dto.domainId,
      courseId: dto.courseId,
      hostId: dto.hostId,
    });

    const completeSession = await this.findOne(session.id);
    await this.notifyLearners(completeSession);
    return this.transformToItem(completeSession);
  }

  async findAll(
    page = 1,
    limit = 20,
    type?: SessionType,
  ): Promise<{ sessions: SessionItemDto[]; total: number }> {
    const where: any = {};
    if (type) where.sessionType = type;

    const [sessions, total] = await this.sessionRepository.findAndCount({
      where,
      relations: ['domain', 'course', 'host'],
      order: { startAt: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    const items = sessions.map((s) => this.transformToItem(s));
    return { sessions: items, total };
  }

  async findOne(id: string): Promise<Session> {
    const session = await this.sessionRepository.findOne({
      where: { id },
      relations: ['domain', 'course', 'host', 'participants'],
    });

    if (!session) {
      throw new NotFoundException('Session not found');
    }

    return session;
  }

  async update(id: string, dto: UpdateSessionDto): Promise<Session> {
    const session = await this.findOne(id);

    if (
      dto.endAt &&
      dto.startAt &&
      new Date(dto.endAt) <= new Date(dto.startAt)
    ) {
      throw new BadRequestException('endAt must be after startAt');
    }

    Object.assign(session, dto);
    return this.sessionRepository.save(session);
  }

  async remove(id: string): Promise<void> {
    const session = await this.findOne(id);
    await this.sessionRepository.remove(session);
  }

  async findByDomain(domainId: string): Promise<SessionItemDto[]> {
    const sessions = await this.sessionRepository.find({
      where: { domain: { id: domainId } },
      relations: ['host', 'domain', 'course', 'course.domain'],
      order: { startAt: 'ASC' },
    });

    return sessions.map((session) => this.transformToItem(session));
  }

  async findByCourse(courseId: string): Promise<Session[]> {
    return this.sessionRepository.find({
      where: { course: { id: courseId } },
      relations: ['host'],
      order: { startAt: 'ASC' },
    });
  }

  async upcoming(limit = 10): Promise<SessionItemDto[]> {
    const sessions = await this.sessionRepository.find({
      where: { startAt: MoreThanOrEqual(new Date()) },
      relations: ['domain', 'course', 'host'],
      order: { startAt: 'ASC' },
      take: limit,
    });

    return sessions.map((session) => this.transformToItem(session));
  }

  private transformToItem(session: Session): SessionItemDto {
    const start = new Date(session.startAt);
    const end = new Date(session.endAt);
    const durationMs = end.getTime() - start.getTime();
    const hours = Math.floor(durationMs / (1000 * 60 * 60));
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
    const duration = hours > 0
      ? `${hours}h${minutes > 0 ? ` ${minutes}min` : ''}`
      : `${minutes}min`;

    const now = new Date();
    const isPast = session.endAt < now;
    const type: 'live' | 'replay' = session.isRecorded && isPast ? 'replay' : 'live';

    const formationName = session.domain?.name || session.course?.domain?.name || 'N/A';
    const dateStr = [
      start.getFullYear(),
      String(start.getMonth() + 1).padStart(2, '0'),
      String(start.getDate()).padStart(2, '0'),
    ].join('-');
    const timeStr = [
      String(start.getHours()).padStart(2, '0'),
      String(start.getMinutes()).padStart(2, '0'),
    ].join(':');

    return {
      id: session.id,
      title: session.title,
      formation: formationName,
      date: dateStr,
      time: timeStr,
      duration,
      type,
      attendees: session.currentParticipants,
      meetingUrl: session.meetingUrl,
      location: session.location,
    };
  }

  async registerParticipant(sessionId: string, userId: string): Promise<void> {
    const session = await this.findOne(sessionId);

    if (
      session.maxParticipants &&
      session.currentParticipants >= session.maxParticipants
    ) {
      throw new BadRequestException('Session is full');
    }

    const alreadyRegistered = session.participants?.some(
      (p) => p.id === userId,
    );
    if (alreadyRegistered) {
      throw new BadRequestException('Already registered for this session');
    }

    await this.sessionRepository
      .createQueryBuilder()
      .relation(Session, 'participants')
      .of(sessionId)
      .add(userId);

    await this.sessionRepository.update(sessionId, {
      currentParticipants: session.currentParticipants + 1,
    });
  }

  async removeParticipant(sessionId: string, userId: string): Promise<void> {
    const session = await this.findOne(sessionId);

    await this.sessionRepository
      .createQueryBuilder()
      .relation(Session, 'participants')
      .of(sessionId)
      .remove(userId);

    await this.sessionRepository.update(sessionId, {
      currentParticipants: Math.max(0, session.currentParticipants - 1),
    });
  }

  private async notifyLearners(session: Session): Promise<void> {
    const domainId = session.domain?.id || session.course?.domain?.id;

    let resolvedDomainId: string | undefined = domainId;
    if (!resolvedDomainId && session.course?.id) {
      const course = await this.courseRepository.findOne({
        where: { id: session.course.id },
        relations: ['domain'],
      });
      resolvedDomainId = course?.domain?.id;
    }

    if (!resolvedDomainId) {
      return;
    }

    const enrollments = await this.enrollmentRepository.find({
      where: { domain: { id: resolvedDomainId } },
      relations: ['user', 'domain'],
    });

    const sessionDate = new Date(session.startAt);
    const date = sessionDate.toISOString().split('T')[0];
    const time = sessionDate.toISOString().slice(11, 16);
    const formationName =
      session.domain?.name ||
      session.course?.domain?.name ||
      enrollments[0]?.domain?.name ||
      'votre formation';

    await Promise.all(
      enrollments.map((enrollment) =>
        this.notificationService.create({
          userId: enrollment.user.id,
          title: `Nouvelle session: ${session.title}`,
          message: `${formationName} - ${date} a ${time}`,
          type: NotificationType.SESSION_SCHEDULED,
          link: `/sessions`,
          metadata: {
            sessionId: session.id,
            formationId: resolvedDomainId,
          },
        }),
      ),
    );
  }
}
