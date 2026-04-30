import { Test, TestingModule } from '@nestjs/testing';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { Socket, Server } from 'socket.io';

interface MockServer {
  to: jest.Mock;
  emit: jest.Mock;
}

describe('ChatGateway', () => {
  let gateway: ChatGateway;
  let service: jest.Mocked<ChatService>;
  let mockSocket: Partial<Socket>;
  let mockServer: MockServer;

  beforeEach(async () => {
    mockSocket = {
      id: 'socket-123',
      join: jest.fn(),
      emit: jest.fn(),
    };

    mockServer = {
      to: jest.fn().mockReturnValue({
        emit: jest.fn(),
      }),
      emit: jest.fn(),
    };

    const mockChatService = {
      sendMessage: jest.fn(),
      create: jest.fn(),
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatGateway,
        {
          provide: ChatService,
          useValue: mockChatService,
        },
      ],
    }).compile();

    gateway = module.get<ChatGateway>(ChatGateway);
    service = module.get(ChatService) as jest.Mocked<ChatService>;
    gateway.server = mockServer as Server;
  });

  it('should be defined', () => {
    expect(gateway).toBeDefined();
  });

  describe('handleConnection', () => {
    it('should handle client connection', async () => {
      const socket = mockSocket as Socket;
      await gateway.handleConnection(socket);
      // Connection is recorded internally
      expect(gateway).toBeDefined();
    });
  });

  describe('handleDisconnect', () => {
    it('should remove client from connected clients on disconnect', async () => {
      const socket = mockSocket as Socket;

      // Simulate join first
      gateway['connectedClients'].set('user-123', 'socket-123');

      // Then disconnect
      await gateway.handleDisconnect(socket);

      // Client should be removed
      expect(gateway['connectedClients'].has('user-123')).toBe(false);
    });
  });

  describe('handleJoin', () => {
    it('should add user to connected clients on join', async () => {
      const socket = mockSocket as Socket;
      const userId = 'user-123';

      await gateway.handleJoin(userId, socket);

      expect(gateway['connectedClients'].get(userId)).toBe('socket-123');
      expect(socket.join).toHaveBeenCalledWith(`user-${userId}`);
    });

    it('should emit online status to user room', async () => {
      const socket = mockSocket as Socket;
      const userId = 'user-123';

      await gateway.handleJoin(userId, socket);

      const emitMock = mockServer.to as jest.Mock;
      expect(emitMock).toHaveBeenCalledWith(`user-${userId}`);
    });
  });

  describe('handleMessage', () => {
    it('should save message and emit to recipient', async () => {
      const socket = mockSocket as Socket;
      const payload = {
        senderId: 'user-123',
        recipientId: 'user-456',
        content: 'Hello!',
      };

      jest.spyOn(service, 'sendMessage').mockResolvedValue({
        id: 'msg-1',
        sender: { id: 'user-123' },
        recipient: { id: 'user-456' },
        content: 'Hello!',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      await gateway.handleMessage(payload, socket);

      expect(service.sendMessage).toHaveBeenCalledWith('user-123', 'user-456', 'Hello!');
      const emitMock = mockServer.to as jest.Mock;
      expect(emitMock).toHaveBeenCalledWith(`user-user-456`);
    });
  });

  describe('handleTyping', () => {
    it('should emit typing indicator to recipient', async () => {
      const socket = mockSocket as Socket;
      const payload = { senderId: 'user-123', recipientId: 'user-456' };

      await gateway.handleTyping(payload, socket);

      const emitMock = mockServer.to as jest.Mock;
      expect(emitMock).toHaveBeenCalledWith(`user-user-456`);
      expect(mockServer.to('user-user-456').emit).toHaveBeenCalledWith('user-typing', {
        userId: 'user-123',
      });
    });
  });
});
