import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { Progress } from '../../database/entities/progress.entity';
import { Lesson } from '../../database/entities/lesson.entity';

describe('ProgressService', () => {
  let service: ProgressService;
  let progressRepository: any;
  let lessonRepository: any;

  const mockProgress: any = {
    id: 'progress-1',
    user: { id: 'user-1' },
    lesson: { id: 'lesson-1', title: 'Test Lesson' },
    completed: false,
    completedAt: null,
    views: 0,
    watchTimeMinutes: 0,
    lastPositionSeconds: 0,
  };

  const mockLesson: any = {
    id: 'lesson-1',
    title: 'Test Lesson',
    course: { id: 'course-1' },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProgressService,
        {
          provide: getRepositoryToken(Progress),
          useValue: {
            create: jest.fn((dto) => dto),
            save: jest.fn((dto) => ({ ...dto, id: 'progress-1' })),
            findOne: jest.fn(),
            update: jest.fn(),
            increment: jest.fn(),
            find: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Lesson),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ProgressService>(ProgressService);
    progressRepository = module.get(getRepositoryToken(Progress));
    lessonRepository = module.get(getRepositoryToken(Lesson));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('trackProgress', () => {
    it('should create progress if not exists', async () => {
      progressRepository.findOne.mockResolvedValue(null);
      progressRepository.save.mockResolvedValue({ ...mockProgress, views: 1 });

      const result = await service.trackProgress('user-1', 'lesson-1');

      expect(progressRepository.create).toHaveBeenCalled();
      expect(progressRepository.save).toHaveBeenCalled();
      expect(result.views).toBe(1);
    });

    it('should increment views if progress exists', async () => {
      progressRepository.findOne.mockResolvedValue({
        ...mockProgress,
        views: 2,
      });
      progressRepository.save.mockResolvedValue({ ...mockProgress, views: 3 });

      const result = await service.trackProgress('user-1', 'lesson-1');

      expect(result.views).toBe(3);
      expect(progressRepository.save).toHaveBeenCalled();
    });
  });

  describe('markComplete', () => {
    it('should mark a lesson as completed', async () => {
      progressRepository.findOne.mockResolvedValue(mockProgress);
      progressRepository.save.mockResolvedValue({
        ...mockProgress,
        completed: true,
        completedAt: new Date(),
      });

      const result = await service.markComplete('user-1', 'lesson-1');

      expect(result.completed).toBe(true);
      expect(progressRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if progress not found', async () => {
      progressRepository.findOne.mockResolvedValue(null);

      await expect(service.markComplete('user-1', 'lesson-1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('getUserProgress', () => {
    it('should return user progress grouped by course', async () => {
      progressRepository.find.mockResolvedValue([
        {
          ...mockProgress,
          lesson: {
            id: 'lesson-1',
            course: { id: 'course-1', title: 'Course 1' },
            title: 'Lesson 1',
          },
        },
        {
          ...mockProgress,
          id: 'progress-2',
          lesson: {
            id: 'lesson-2',
            course: { id: 'course-1', title: 'Course 1' },
            title: 'Lesson 2',
          },
        },
      ]);

      const result = await service.getUserProgress('user-1');

      expect(result).toHaveProperty('overall');
      expect(result).toHaveProperty('byCourse');
      expect(result.byCourse).toHaveLength(1);
      expect(result.byCourse[0]).toHaveProperty('courseId', 'course-1');
      expect(result.byCourse[0].total).toBe(2);
    });
  });
});
