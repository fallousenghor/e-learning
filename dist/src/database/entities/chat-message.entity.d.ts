import { BaseEntityClass } from './base.entity';
import { User } from './user.entity';
export declare class ChatMessage extends BaseEntityClass {
    content: string;
    isRead: boolean;
    sender: User;
    recipient: User;
}
