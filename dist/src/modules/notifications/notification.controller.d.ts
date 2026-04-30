import { NotificationService } from './notification.service';
export declare class NotificationController {
    private readonly notificationService;
    constructor(notificationService: NotificationService);
    findByUser(userId: string, page?: number, limit?: number): Promise<{
        notifications: import("./dto").NotificationItemDto[];
        total: number;
        unreadCount: number;
    }>;
    getUnreadCount(userId: string): Promise<{
        count: number;
    }>;
    getUnreadCountLegacy(userId: string): Promise<{
        count: number;
    }>;
    markAsRead(id: string, userId: string): Promise<void>;
    markAsReadLegacy(id: string, userId: string): Promise<void>;
    markAllAsRead(userId: string): Promise<void>;
    markAllAsReadLegacy(userId: string): Promise<void>;
    remove(id: string, userId: string): Promise<{
        message: string;
    }>;
}
