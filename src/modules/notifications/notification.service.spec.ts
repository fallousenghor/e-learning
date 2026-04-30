import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationService } from './notification.service';
import { Notification } from '../../database/entities/notification.entity';
import { NotificationGateway } from './notification.gateway';
import { NotificationType } from '../../utils/enums';

describe('NotificationService', () => {
  let service: NotificationService;
  let notificationRepository: any;
  let notificationGateway: any;

  const mockNotification: any = {
    id: 'notif-1',
    title: 'Test Notification',
    message: 'Test message',
    type: NotificationType.SYSTEM,
    link: '/test',
    metadata: {},
    isRead: false,
    user: { id: 'user-1' },
    sender: { id: 'user-2' },
    created_at: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationService,
        {
          provide: getRepositoryToken(Notification),
          useValue: {
            create: jest.fn((dto) => dto),
            save: jest.fn((dto) => ({
              ...dto,
              id: 'notif-1',
              created_at: new Date(),
            })),
            findAndCount: jest.fn(),
            count: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: NotificationGateway,
          useValue: {
            sendNotification: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<NotificationService>(NotificationService);
    notificationRepository = module.get(getRepositoryToken(Notification));
    notificationGateway = module.get(NotificationGateway);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a notification and push via WebSocket', async () => {
      const dto = {
        userId: 'user-1',
        title: 'Test',
        message: 'Test message',
        type: NotificationType.SYSTEM,
      };

      const result = await service.create(dto);

      expect(result).toHaveProperty('title', 'Test');
      expect(notificationRepository.save).toHaveBeenCalled();
      expect(notificationGateway.sendNotification).toHaveBeenCalledWith(
        'user-1',
        expect.objectContaining({
          title: 'Test',
          message: 'Test message',
        }),
      );
    });
  });

  describe('findByUser', () => {
    it('should return paginated notifications with unread count', async () => {
      notificationRepository.findAndCount.mockResolvedValue([
        [mockNotification],
        1,
      ]);
      notificationRepository.count.mockResolvedValue(1);

      const result = await service.findByUser('user-1', 1, 20);

      expect(result.notifications).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.unreadCount).toBe(1);
    });
  });

  describe('markAsRead', () => {
    it('should mark a notification as read', async () => {
      await service.markAsRead('notif-1', 'user-1');

      expect(notificationRepository.update).toHaveBeenCalledWith(
        { id: 'notif-1', user: { id: 'user-1' } },
        { isRead: true },
      );
    });
  });

  describe('markAllAsRead', () => {
    it('should mark all notifications as read', async () => {
      await service.markAllAsRead('user-1');

      expect(notificationRepository.update).toHaveBeenCalledWith(
        { user: { id: 'user-1' }, isRead: false },
        { isRead: true },
      );
    });
  });

  describe('getUnreadCount', () => {
    it('should return unread count', async () => {
      notificationRepository.count.mockResolvedValue(3);

      const result = await service.getUnreadCount('user-1');

      expect(result).toBe(3);
    });
  });

  describe('remove', () => {
    it('should delete a notification', async () => {
      await service.remove('notif-1', 'user-1');

      expect(notificationRepository.delete).toHaveBeenCalledWith({
        id: 'notif-1',
        user: { id: 'user-1' },
      });
    });
  });
});
