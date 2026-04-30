import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from '../../database/entities/notification.entity';
import { User } from '../../database/entities/user.entity';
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

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
    private notificationGateway: NotificationGateway,
  ) {}

  async create(dto: CreateNotificationDto): Promise<Notification> {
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

    // Push en temps réel via WebSocket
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

   async findByUser(
     userId: string,
     page = 1,
     limit = 20,
   ): Promise<{
     notifications: NotificationItemDto[];
     total: number;
     unreadCount: number;
   }> {
     const [notifications, total] =
       await this.notificationRepository.findAndCount({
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

  async markAsRead(notificationId: string, userId: string): Promise<void> {
    await this.notificationRepository.update(
      { id: notificationId, user: { id: userId } },
      { isRead: true },
    );
  }

  async markAllAsRead(userId: string): Promise<void> {
    await this.notificationRepository.update(
      { user: { id: userId }, isRead: false },
      { isRead: true },
    );
  }

  async remove(notificationId: string, userId: string): Promise<void> {
    await this.notificationRepository.delete({
      id: notificationId,
      user: { id: userId },
    });
  }

   async getUnreadCount(userId: string): Promise<number> {
     return this.notificationRepository.count({
       where: { user: { id: userId }, isRead: false },
     });
   }

   private transformToItem(notification: Notification): NotificationItemDto {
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

   private mapNotificationType(type: NotificationType): NotificationItemDto['type'] {
     switch (type) {
       case NotificationType.SESSION_SCHEDULED:
         return 'session';
       case NotificationType.QUIZ_COMPLETED:
       case NotificationType.QUIZ_FAILED:
       case NotificationType.ASSIGNMENT_GRADED:
       case NotificationType.ASSIGNMENT_SUBMITTED:
       case NotificationType.ASSIGNMENT_REJECTED:
         return 'quiz';
       case NotificationType.CERTIFICATE_ISSUED:
       case NotificationType.CERTIFICATE_READY:
       case NotificationType.CERTIFICATE_REVOKED:
         return 'certificate';
       default:
         return 'announcement';
     }
   }
 }
