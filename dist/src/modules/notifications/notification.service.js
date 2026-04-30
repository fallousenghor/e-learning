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
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_entity_1 = require("../../database/entities/notification.entity");
const enums_1 = require("../../utils/enums");
const notification_gateway_1 = require("./notification.gateway");
let NotificationService = class NotificationService {
    notificationRepository;
    notificationGateway;
    constructor(notificationRepository, notificationGateway) {
        this.notificationRepository = notificationRepository;
        this.notificationGateway = notificationGateway;
    }
    async create(dto) {
        const notification = this.notificationRepository.create({
            user: { id: dto.userId },
            title: dto.title,
            message: dto.message,
            type: dto.type,
            link: dto.link,
            metadata: dto.metadata,
            isRead: false,
        });
        const saved = await this.notificationRepository.save(notification);
        this.notificationGateway.sendNotification(dto.userId, {
            id: saved.id,
            title: saved.title,
            message: saved.message,
            type: saved.type,
            link: saved.link,
            metadata: saved.metadata,
            createdAt: saved.created_at,
        });
        return saved;
    }
    async findByUser(userId, page = 1, limit = 20) {
        const [notifications, total] = await this.notificationRepository.findAndCount({
            where: { user: { id: userId } },
            relations: ['sender'],
            order: { created_at: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        const unreadCount = await this.notificationRepository.count({
            where: { user: { id: userId }, isRead: false },
        });
        const items = notifications.map((n) => this.transformToItem(n));
        return { notifications: items, total, unreadCount };
    }
    async markAsRead(notificationId, userId) {
        await this.notificationRepository.update({ id: notificationId, user: { id: userId } }, { isRead: true });
    }
    async markAllAsRead(userId) {
        await this.notificationRepository.update({ user: { id: userId }, isRead: false }, { isRead: true });
    }
    async remove(notificationId, userId) {
        await this.notificationRepository.delete({
            id: notificationId,
            user: { id: userId },
        });
    }
    async getUnreadCount(userId) {
        return this.notificationRepository.count({
            where: { user: { id: userId }, isRead: false },
        });
    }
    transformToItem(notification) {
        return {
            id: notification.id,
            type: this.mapNotificationType(notification.type),
            message: notification.message,
            time: notification.created_at.toISOString(),
            read: notification.isRead,
            title: notification.title,
            link: notification.link,
            sender: notification.sender
                ? {
                    id: notification.sender.id,
                    firstName: notification.sender.firstName,
                    lastName: notification.sender.lastName,
                    email: notification.sender.email,
                    avatarUrl: notification.sender.avatarUrl,
                }
                : undefined,
        };
    }
    mapNotificationType(type) {
        switch (type) {
            case enums_1.NotificationType.SESSION_SCHEDULED:
                return 'session';
            case enums_1.NotificationType.QUIZ_COMPLETED:
            case enums_1.NotificationType.QUIZ_FAILED:
            case enums_1.NotificationType.ASSIGNMENT_GRADED:
            case enums_1.NotificationType.ASSIGNMENT_SUBMITTED:
            case enums_1.NotificationType.ASSIGNMENT_REJECTED:
                return 'quiz';
            case enums_1.NotificationType.CERTIFICATE_ISSUED:
            case enums_1.NotificationType.CERTIFICATE_READY:
            case enums_1.NotificationType.CERTIFICATE_REVOKED:
                return 'certificate';
            default:
                return 'announcement';
        }
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        notification_gateway_1.NotificationGateway])
], NotificationService);
//# sourceMappingURL=notification.service.js.map