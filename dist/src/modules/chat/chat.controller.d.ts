import { ChatService } from './chat.service';
export declare class ChatController {
    private readonly chatService;
    constructor(chatService: ChatService);
    sendMessage(body: {
        recipientId: string;
        content: string;
    }, senderId: string): Promise<import("../../database/entities").ChatMessage>;
    getConversations(userId: string): Promise<any[]>;
    getConversation(otherUserId: string, userId: string, page?: number, limit?: number): Promise<{
        data: import("../../database/entities").ChatMessage[];
        total: number;
    }>;
    markAsRead(messageId: string): Promise<void>;
    getUnreadCount(userId: string): Promise<number>;
}
