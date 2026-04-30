import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { LessonService } from './lesson.service';
import { Lesson } from '../../database/entities/lesson.entity';
import { LessonContentType } from '../../utils/enums';

describe('LessonService', () => {
  let service: LessonService;
  let lessonRepository: any;

  const mockLesson: any = {
    id: 'lesson-1',
    title: 'Test Lesson',
    contentType: LessonContentType.VIDEO,
    content: '<p>Test content</p>',
    videoUrl: 'https://example.com/video.mp4',
    durationMinutes: 30,
    orderIndex: 1,
    publishedAt: new Date(),
    isLocked: false,
    viewCount: 0,
    course: { id: 'course-1', title: 'Test Course' },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LessonService,
        {
          provide: getRepositoryToken(Lesson),
          useValue: {
            create: jest.fn((dto) => dto),
            save: jest.fn((dto) => ({ ...dto, id: 'lesson-1' })),
            findOne: jest.fn(),
            find: jest.fn(),
            softDelete: jest.fn(),
            update: jest.fn(),
            increment: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<LessonService>(LessonService);
    lessonRepository = module.get(getRepositoryToken(Lesson));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByCourseId', () => {
    it('should return lessons for a course', async () => {
      lessonRepository.find.mockResolvedValue([mockLesson]);

      const result = await service.findByCourseId('course-1');

      expect(result).toHaveLength(1);
      expect(lessonRepository.find).toHaveBeenCalledWith({
        where: { course: { id: 'course-1' } },
        relations: ['quiz'],
        order: { orderIndex: 'ASC' },
      });
    });
  });

  describe('findOne', () => {
    it('should return a lesson by id', async () => {
      lessonRepository.findOne.mockResolvedValue(mockLesson);

      const result = await service.findOne('lesson-1');

      expect(result).toBe(mockLesson);
    });

    it('should throw NotFoundException if not found', async () => {
      lessonRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('create', () => {
    it('should create a new lesson', async () => {
      const dto = {
        title: 'New Lesson',
        contentType: LessonContentType.ARTICLE,
        content: '<p>Content</p>',
        courseId: 'course-1',
        orderIndex: 2,
      };

      const result = await service.create(dto);

      expect(result).toHaveProperty('title', 'New Lesson');
      expect(lessonRepository.save).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a lesson', async () => {
      lessonRepository.findOne.mockResolvedValue(mockLesson);
      lessonRepository.save.mockResolvedValue({
        ...mockLesson,
        title: 'Updated Lesson',
      });

      const result = await service.update('lesson-1', {
        title: 'Updated Lesson',
      });

      expect(result.title).toBe('Updated Lesson');
    });

    it('should throw if not found', async () => {
      lessonRepository.findOne.mockResolvedValue(null);

      await expect(
        service.update('nonexistent', { title: 'Test' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('markAsViewed', () => {
    it('should increment view count', async () => {
      await service.markAsViewed('lesson-1');

      expect(lessonRepository.increment).toHaveBeenCalledWith(
        { id: 'lesson-1' },
        'viewCount',
        1,
      );
    });
  });

  describe('remove', () => {
    it('should soft delete a lesson', async () => {
      lessonRepository.findOne.mockResolvedValue(mockLesson);

      await service.remove('lesson-1');

      expect(lessonRepository.softDelete).toHaveBeenCalledWith('lesson-1');
    });
  });
});
