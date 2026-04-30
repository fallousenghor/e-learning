export declare class NotificationItemDto {
    id: string;
    type: string;
    message: string;
    time: string;
    read: boolean;
    title?: string;
    link?: string;
    sender?: {
        id: string;
        firstName: string;
        lastName: string;
        email: string;
        avatarUrl?: string;
    };
}
