import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CourseService } from './course.service';
import { Course } from '../../database/entities/course.entity';
import { CourseStatus } from '../../utils/enums';

describe('CourseService', () => {
  let service: CourseService;
  let courseRepository: jest.Mocked<Repository<Course>>;

  const mockCourse: Partial<Course> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    title: 'Introduction to Commerce',
    description: 'Learn the basics',
    orderIndex: 1,
    durationHours: 40,
    status: CourseStatus.PUBLISHED,
  } as Partial<Course>;

  const mockDomainId = 'domain-123';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CourseService,
        {
          provide: getRepositoryToken(Course),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            findAndCount: jest.fn(),
            softDelete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<CourseService>(CourseService);
    courseRepository = module.get(getRepositoryToken(Course));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const courseDto = {
      title: 'New Course',
      domainId: mockDomainId,
      orderIndex: 1,
    } as any;

    it('should create a new course', async () => {
      courseRepository.create.mockReturnValue(courseDto);
      courseRepository.save.mockResolvedValue(courseDto);

      const result = await service.create(courseDto);

      expect(courseRepository.create).toHaveBeenCalledWith(courseDto);
      expect(courseRepository.save).toHaveBeenCalled();
    });
  });

  describe('findByDomainId', () => {
    it('should return courses by domain', async () => {
      courseRepository.findAndCount.mockResolvedValue([
        [mockCourse as Course],
        1,
      ]);

      const result = await service.findByDomainId(mockDomainId);

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(courseRepository.findAndCount).toHaveBeenCalledWith({
        where: { domain: { id: mockDomainId } },
        relations: ['lessons', 'formateur'],
        order: { orderIndex: 'ASC' },
        skip: 0,
        take: 20,
      });
    });

    it('should use pagination', async () => {
      courseRepository.findAndCount.mockResolvedValue([[], 0]);

      await service.findByDomainId(mockDomainId, 2, 10);

      expect(courseRepository.findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          skip: 10,
          take: 10,
        }),
      );
    });
  });

  describe('findOne', () => {
    const courseId = '123e4567-e89b-12d3-a456-426614174000';

    it('should return course if found', async () => {
      courseRepository.findOne.mockResolvedValue(mockCourse as Course);

      const result = await service.findOne(courseId);

      expect(result).toEqual(mockCourse);
    });

    it('should throw NotFoundException if course not found', async () => {
      courseRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(courseId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const courseId = '123e4567-e89b-12d3-a456-426614174000';
    const updateDto = { title: 'Updated Course' };

    it('should update course successfully', async () => {
      courseRepository.findOne.mockResolvedValue(mockCourse as Course);
      courseRepository.save.mockResolvedValue({
        ...mockCourse,
        ...updateDto,
      } as Course);

      const result = await service.update(courseId, updateDto);

      expect(courseRepository.save).toHaveBeenCalled();
      expect(result.title).toBe('Updated Course');
    });
  });

  describe('remove', () => {
    const courseId = '123e4567-e89b-12d3-a456-426614174000';

    it('should soft delete course successfully', async () => {
      courseRepository.findOne.mockResolvedValue(mockCourse as Course);
      courseRepository.softDelete.mockResolvedValue({ affected: 1 } as any);

      await service.remove(courseId);

      expect(courseRepository.softDelete).toHaveBeenCalledWith(courseId);
    });
  });
});
