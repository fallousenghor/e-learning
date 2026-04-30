import { Repository } from 'typeorm';
import { Notification } from '../../database/entities/notification.entity';
import { NotificationType } from '../../utils/enums';
import { NotificationGateway } from './notification.gateway';
import { NotificationItemDto } from './dto/notification-item.dto';
export interface CreateNotificationDto {
    userId: string;
    title: string;
    message: string;
    type: NotificationType;
    link?: string;
    metadata?: Record<string, any>;
}
export declare class NotificationService {
    private notificationRepository;
    private notificationGateway;
    constructor(notificationRepository: Repository<Notification>, notificationGateway: NotificationGateway);
    create(dto: CreateNotificationDto): Promise<Notification>;
    findByUser(userId: string, page?: number, limit?: number): Promise<{
        notifications: NotificationItemDto[];
        total: number;
        unreadCount: number;
    }>;
    markAsRead(notificationId: string, userId: string): Promise<void>;
    markAllAsRead(userId: string): Promise<void>;
    remove(notificationId: string, userId: string): Promise<void>;
    getUnreadCount(userId: string): Promise<number>;
    private transformToItem;
    private mapNotificationType;
}
