import { BaseEntityClass } from './base.entity';
import { User } from './user.entity';
import { NotificationType } from '../../utils/enums';
export declare class Notification extends BaseEntityClass {
    user: User;
    sender: User;
    title: string;
    message: string;
    type: NotificationType;
    isRead: boolean;
    link: string;
    metadata: Record<string, any>;
}
