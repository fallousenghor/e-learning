"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const session_entity_1 = require("../../database/entities/session.entity");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const course_entity_1 = require("../../database/entities/course.entity");
const notification_service_1 = require("../notifications/notification.service");
const enums_1 = require("../../utils/enums");
let SessionService = class SessionService {
    sessionRepository;
    enrollmentRepository;
    courseRepository;
    notificationService;
    constructor(sessionRepository, enrollmentRepository, courseRepository, notificationService) {
        this.sessionRepository = sessionRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.courseRepository = courseRepository;
        this.notificationService = notificationService;
    }
    async create(dto) {
        if (new Date(dto.endAt) <= new Date(dto.startAt)) {
            throw new common_1.BadRequestException('endAt must be after startAt');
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
    async createFromFrontend(dto) {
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
    async findAll(page = 1, limit = 20, type) {
        const where = {};
        if (type)
            where.sessionType = type;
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
    async findOne(id) {
        const session = await this.sessionRepository.findOne({
            where: { id },
            relations: ['domain', 'course', 'host', 'participants'],
        });
        if (!session) {
            throw new common_1.NotFoundException('Session not found');
        }
        return session;
    }
    async update(id, dto) {
        const session = await this.findOne(id);
        if (dto.endAt &&
            dto.startAt &&
            new Date(dto.endAt) <= new Date(dto.startAt)) {
            throw new common_1.BadRequestException('endAt must be after startAt');
        }
        Object.assign(session, dto);
        return this.sessionRepository.save(session);
    }
    async remove(id) {
        const session = await this.findOne(id);
        await this.sessionRepository.remove(session);
    }
    async findByDomain(domainId) {
        const sessions = await this.sessionRepository.find({
            where: { domain: { id: domainId } },
            relations: ['host', 'domain', 'course', 'course.domain'],
            order: { startAt: 'ASC' },
        });
        return sessions.map((session) => this.transformToItem(session));
    }
    async findByCourse(courseId) {
        return this.sessionRepository.find({
            where: { course: { id: courseId } },
            relations: ['host'],
            order: { startAt: 'ASC' },
        });
    }
    async upcoming(limit = 10) {
        const sessions = await this.sessionRepository.find({
            where: { startAt: (0, typeorm_2.MoreThanOrEqual)(new Date()) },
            relations: ['domain', 'course', 'host'],
            order: { startAt: 'ASC' },
            take: limit,
        });
        return sessions.map((session) => this.transformToItem(session));
    }
    transformToItem(session) {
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
        const type = session.isRecorded && isPast ? 'replay' : 'live';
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
    async registerParticipant(sessionId, userId) {
        const session = await this.findOne(sessionId);
        if (session.maxParticipants &&
            session.currentParticipants >= session.maxParticipants) {
            throw new common_1.BadRequestException('Session is full');
        }
        const alreadyRegistered = session.participants?.some((p) => p.id === userId);
        if (alreadyRegistered) {
            throw new common_1.BadRequestException('Already registered for this session');
        }
        await this.sessionRepository
            .createQueryBuilder()
            .relation(session_entity_1.Session, 'participants')
            .of(sessionId)
            .add(userId);
        await this.sessionRepository.update(sessionId, {
            currentParticipants: session.currentParticipants + 1,
        });
    }
    async removeParticipant(sessionId, userId) {
        const session = await this.findOne(sessionId);
        await this.sessionRepository
            .createQueryBuilder()
            .relation(session_entity_1.Session, 'participants')
            .of(sessionId)
            .remove(userId);
        await this.sessionRepository.update(sessionId, {
            currentParticipants: Math.max(0, session.currentParticipants - 1),
        });
    }
    async notifyLearners(session) {
        const domainId = session.domain?.id || session.course?.domain?.id;
        let resolvedDomainId = domainId;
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
        const formationName = session.domain?.name ||
            session.course?.domain?.name ||
            enrollments[0]?.domain?.name ||
            'votre formation';
        await Promise.all(enrollments.map((enrollment) => this.notificationService.create({
            userId: enrollment.user.id,
            title: `Nouvelle session: ${session.title}`,
            message: `${formationName} - ${date} a ${time}`,
            type: enums_1.NotificationType.SESSION_SCHEDULED,
            link: `/sessions`,
            metadata: {
                sessionId: session.id,
                formationId: resolvedDomainId,
            },
        })));
    }
};
exports.SessionService = SessionService;
exports.SessionService = SessionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(session_entity_1.Session)),
    __param(1, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(2, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        notification_service_1.NotificationService])
], SessionService);
//# sourceMappingURL=session.service.js.map