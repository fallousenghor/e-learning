import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
export declare class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly chatService;
    server: Server;
    private connectedClients;
    constructor(chatService: ChatService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): Promise<void>;
    handleJoin(userId: string, client: Socket): Promise<void>;
    handleMessage(data: {
        senderId: string;
        recipientId: string;
        content: string;
    }, client: Socket): Promise<void>;
    handleTyping(data: {
        senderId: string;
        recipientId: string;
    }, client: Socket): Promise<void>;
}
