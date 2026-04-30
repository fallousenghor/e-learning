import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { SessionService } from './session.service';
import { Session } from '../../database/entities/session.entity';
import { SessionType } from '../../utils/enums';

describe('SessionService', () => {
  let service: SessionService;
  let sessionRepository: any;

  const mockSession: any = {
    id: 'session-1',
    title: 'Webinaire Commerce',
    description: 'Session en ligne',
    sessionType: SessionType.WEBINAIRE,
    startAt: new Date(Date.now() + 86400000),
    endAt: new Date(Date.now() + 90000000),
    meetingUrl: 'https://jitsi.example.com/room1',
    isOnline: true,
    isRecorded: false,
    maxParticipants: 50,
    currentParticipants: 10,
    domain: { id: 'domain-1', name: 'Commerce' },
    course: { id: 'course-1', title: 'Course 1' },
    host: { id: 'formateur-1', firstName: 'Jean' },
    participants: [],
  };

  const mockRelationBuilder = {
    of: jest.fn(() => ({
      add: jest.fn().mockResolvedValue(undefined),
      remove: jest.fn().mockResolvedValue(undefined),
    })),
  };

  const mockQueryBuilder = {
    relation: jest.fn(() => mockRelationBuilder),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionService,
        {
          provide: getRepositoryToken(Session),
          useValue: {
            create: jest.fn((dto) => dto),
            save: jest.fn((dto) => ({ ...dto, id: 'session-1' })),
            findOne: jest.fn(),
            findAndCount: jest.fn(),
            find: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
            createQueryBuilder: jest.fn(() => mockQueryBuilder),
          },
        },
      ],
    }).compile();

    service = module.get<SessionService>(SessionService);
    sessionRepository = module.get(getRepositoryToken(Session));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new session', async () => {
      const dto = {
        title: 'New Session',
        sessionType: SessionType.WEBINAIRE,
        startAt: new Date(Date.now() + 86400000),
        endAt: new Date(Date.now() + 90000000),
        isOnline: true,
      };

      const result = await service.create(dto);

      expect(result).toHaveProperty('title', 'New Session');
      expect(sessionRepository.save).toHaveBeenCalled();
    });

    it('should throw if endAt is before startAt', async () => {
      const dto = {
        title: 'Bad Session',
        sessionType: SessionType.WEBINAIRE,
        startAt: new Date(Date.now() + 90000000),
        endAt: new Date(Date.now() + 86400000),
        isOnline: true,
      };

      await expect(service.create(dto)).rejects.toThrow(
        'endAt must be after startAt',
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated sessions', async () => {
      sessionRepository.findAndCount.mockResolvedValue([[mockSession], 1]);

      const result = await service.findAll(1, 20);

      expect(result.sessions).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('findOne', () => {
    it('should return a session by id', async () => {
      sessionRepository.findOne.mockResolvedValue(mockSession);

      const result = await service.findOne('session-1');

      expect(result).toBe(mockSession);
    });

    it('should throw NotFoundException if not found', async () => {
      sessionRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should update a session', async () => {
      sessionRepository.findOne.mockResolvedValue(mockSession);
      sessionRepository.save.mockResolvedValue({
        ...mockSession,
        title: 'Updated Session',
      });

      const result = await service.update('session-1', {
        title: 'Updated Session',
      });

      expect(result.title).toBe('Updated Session');
    });
  });

  describe('registerParticipant', () => {
    it('should register a user for a session', async () => {
      sessionRepository.findOne.mockResolvedValue({
        ...mockSession,
        participants: [],
      });

      await service.registerParticipant('session-1', 'user-1');

      expect(sessionRepository.update).toHaveBeenCalledWith('session-1', {
        currentParticipants: 11,
      });
    });

    it('should throw if session is full', async () => {
      sessionRepository.findOne.mockResolvedValue({
        ...mockSession,
        maxParticipants: 10,
        currentParticipants: 10,
        participants: [],
      });

      await expect(
        service.registerParticipant('session-1', 'user-1'),
      ).rejects.toThrow('Session is full');
    });

    it('should throw if already registered', async () => {
      sessionRepository.findOne.mockResolvedValue({
        ...mockSession,
        participants: [{ id: 'user-1' }],
      });

      await expect(
        service.registerParticipant('session-1', 'user-1'),
      ).rejects.toThrow('Already registered for this session');
    });
  });

  describe('removeParticipant', () => {
    it('should unregister a user from a session', async () => {
      sessionRepository.findOne.mockResolvedValue({
        ...mockSession,
        participants: [{ id: 'user-1' }],
        currentParticipants: 11,
      });

      await service.removeParticipant('session-1', 'user-1');

      expect(sessionRepository.update).toHaveBeenCalledWith('session-1', {
        currentParticipants: 10,
      });
    });
  });

  describe('upcoming', () => {
    it('should return upcoming sessions', async () => {
      sessionRepository.find.mockResolvedValue([mockSession]);

      const result = await service.upcoming(10);

      expect(result).toHaveLength(1);
    });
  });

  describe('remove', () => {
    it('should remove a session', async () => {
      sessionRepository.findOne.mockResolvedValue(mockSession);

      await service.remove('session-1');

      expect(sessionRepository.remove).toHaveBeenCalledWith(mockSession);
    });
  });
});
