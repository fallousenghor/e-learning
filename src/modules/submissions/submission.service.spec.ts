import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { SubmissionService } from './submission.service';
import { Submission } from '../../database/entities/submission.entity';
import { SubmissionStatus } from '../../utils/enums';

describe('SubmissionService', () => {
  let service: SubmissionService;
  let submissionRepository: any;

  const mockSubmission: any = {
    id: 'sub-1',
    fileUrl: 'https://example.com/submission.pdf',
    submittedAt: new Date(),
    score: null,
    feedback: null,
    status: SubmissionStatus.PENDING,
    maxAttempts: 3,
    attemptsCount: 1,
    user: { id: 'user-1', firstName: 'John' },
    lesson: { id: 'lesson-1', title: 'Lesson 1' },
    gradedBy: null,
    gradedAt: null,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubmissionService,
        {
          provide: getRepositoryToken(Submission),
          useValue: {
            create: jest.fn((dto) => dto),
            save: jest.fn((dto) => ({ ...dto, id: 'sub-1' })),
            findOne: jest.fn(),
            find: jest.fn(),
            softDelete: jest.fn(),
            update: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<SubmissionService>(SubmissionService);
    submissionRepository = module.get(getRepositoryToken(Submission));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new submission', async () => {
      submissionRepository.findOne.mockResolvedValue(null);

      const result = await service.create(
        'user-1',
        'lesson-1',
        'https://example.com/file.pdf',
      );

      expect(result).toHaveProperty('fileUrl');
      expect(result.attemptsCount).toBe(1);
      expect(result.status).toBe(SubmissionStatus.PENDING);
      expect(submissionRepository.save).toHaveBeenCalled();
    });

    it('should increment attempts for existing submission', async () => {
      submissionRepository.findOne.mockResolvedValue({
        ...mockSubmission,
        attemptsCount: 1,
        maxAttempts: 3,
      });

      const result = await service.create(
        'user-1',
        'lesson-1',
        'https://example.com/file2.pdf',
      );

      expect(result.attemptsCount).toBe(2);
    });

    it('should throw if maximum attempts reached', async () => {
      submissionRepository.findOne.mockResolvedValue({
        ...mockSubmission,
        attemptsCount: 3,
        maxAttempts: 3,
      });

      await expect(
        service.create('user-1', 'lesson-1', 'https://example.com/file3.pdf'),
      ).rejects.toThrow('Maximum attempts reached');
    });
  });

  describe('findByUser', () => {
    it('should return submissions for a user', async () => {
      submissionRepository.find.mockResolvedValue([mockSubmission]);

      const result = await service.findByUser('user-1');

      expect(result).toHaveLength(1);
      expect(submissionRepository.find).toHaveBeenCalledWith({
        where: { user: { id: 'user-1' } },
        relations: ['lesson', 'gradedBy'],
        order: { submittedAt: 'DESC' },
      });
    });
  });

  describe('grade', () => {
    it('should grade a submission', async () => {
      submissionRepository.findOne.mockResolvedValue(mockSubmission);
      submissionRepository.save.mockResolvedValue({
        ...mockSubmission,
        score: 85,
        feedback: 'Good work',
        status: SubmissionStatus.GRADED,
      });

      const result = await service.grade(
        'sub-1',
        85,
        'Good work',
        'formateur-1',
      );

      expect(result.score).toBe(85);
      expect(result.status).toBe(SubmissionStatus.GRADED);
      expect(submissionRepository.update).toHaveBeenCalled();
    });

    it('should throw if submission not found', async () => {
      submissionRepository.findOne.mockResolvedValue(null);

      await expect(
        service.grade('nonexistent', 85, 'Good', 'formateur-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findOne', () => {
    it('should return a submission by id', async () => {
      submissionRepository.findOne.mockResolvedValue(mockSubmission);

      const result = await service.findOne('sub-1');

      expect(result).toBe(mockSubmission);
    });

    it('should throw NotFoundException if not found', async () => {
      submissionRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    it('should soft delete a submission', async () => {
      submissionRepository.findOne.mockResolvedValue(mockSubmission);

      await service.remove('sub-1');

      expect(submissionRepository.softDelete).toHaveBeenCalledWith('sub-1');
    });
  });

  describe('findByCourse', () => {
    it('should return submissions for a course', async () => {
      submissionRepository.createQueryBuilder.mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([mockSubmission]),
      });

      const result = await service.findByCourse('course-1');

      expect(result).toHaveLength(1);
    });
  });
});
