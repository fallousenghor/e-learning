import { Repository } from 'typeorm';
import { ChatMessage } from '../../database/entities/chat-message.entity';
export declare class ChatService {
    private chatMessageRepository;
    constructor(chatMessageRepository: Repository<ChatMessage>);
    sendMessage(senderId: string, recipientId: string, content: string): Promise<ChatMessage>;
    getConversation(userId: string, otherUserId: string, page?: number, limit?: number): Promise<{
        data: ChatMessage[];
        total: number;
    }>;
    getConversations(userId: string): Promise<any[]>;
    markAsRead(messageId: string): Promise<void>;
    getUnreadCount(userId: string): Promise<number>;
}
