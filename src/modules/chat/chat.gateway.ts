import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedClients = new Map<string, string>(); // userId -> socketId

  constructor(private readonly chatService: ChatService) {}

  async handleConnection(client: Socket) {
    // Client connected - connection handled by Socket.io
  }

  async handleDisconnect(client: Socket) {
    // Remove from connected clients
    for (const [userId, socketId] of this.connectedClients.entries()) {
      if (socketId === client.id) {
        this.connectedClients.delete(userId);
        break;
      }
    }
    // Client disconnected - cleanup completed
  }

  @SubscribeMessage('join')
  async handleJoin(
    @MessageBody() userId: string,
    @ConnectedSocket() client: Socket,
  ) {
    this.connectedClients.set(userId, client.id);
    client.join(`user-${userId}`);
    this.server.to(`user-${userId}`).emit('online', { userId });
  }

  @SubscribeMessage('send-message')
  async handleMessage(
    @MessageBody()
    data: { senderId: string; recipientId: string; content: string },
    @ConnectedSocket() client: Socket,
  ) {
    const message = await this.chatService.sendMessage(
      data.senderId,
      data.recipientId,
      data.content,
    );

    // Send to recipient if online
    this.server.to(`user-${data.recipientId}`).emit('new-message', message);

    // Also send back to sender
    client.emit('message-sent', message);
  }

  @SubscribeMessage('typing')
  async handleTyping(
    @MessageBody() data: { senderId: string; recipientId: string },
    @ConnectedSocket() client: Socket,
  ) {
    this.server
      .to(`user-${data.recipientId}`)
      .emit('user-typing', { userId: data.senderId });
  }
}
