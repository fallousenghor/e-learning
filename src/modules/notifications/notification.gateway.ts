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
import { Logger } from '@nestjs/common';

/**
 * NotificationGateway — Push les notifications en temps réel aux utilisateurs connectés.
 * Chaque utilisateur rejoint une room personnelle : `user:<userId>`
 */
@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
  },
  namespace: 'notifications',
})
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(NotificationGateway.name);
  private connectedUsers: Map<string, string> = new Map(); // socketId -> userId

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId as string;
    if (userId) {
      this.connectedUsers.set(client.id, userId);
      client.join(`user:${userId}`);
      this.logger.log(`User ${userId} connected (socket: ${client.id})`);
    }
  }

  handleDisconnect(client: Socket) {
    const userId = this.connectedUsers.get(client.id);
    if (userId) {
      this.connectedUsers.delete(client.id);
      client.leave(`user:${userId}`);
      this.logger.log(`User ${userId} disconnected`);
    }
  }

  /**
   * Envoyer une notification à un utilisateur spécifique.
   * Appelable depuis n'importe quel service via le provider NotificationGateway.
   */
  sendNotification(userId: string, notification: any): void {
    this.server.to(`user:${userId}`).emit('notification', notification);
  }

  /**
   * Envoyer une notification broadcast à tous les connectés.
   */
  sendBroadcast(event: string, data: any): void {
    this.server.emit(event, data);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket): void {
    client.emit('pong', { timestamp: Date.now() });
  }
}
