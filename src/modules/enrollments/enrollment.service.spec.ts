import { Test, TestingModule } from '@nestjs/testing';
import {
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EnrollmentService } from './enrollment.service';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Domain } from '../../database/entities/domain.entity';
import { User } from '../../database/entities/user.entity';
import {
  EnrollmentStatus,
  PaymentStatus,
  DomainStatus,
} from '../../utils/enums';

describe('EnrollmentService', () => {
  let service: EnrollmentService;
  let enrollmentRepository: jest.Mocked<Repository<Enrollment>>;
  let domainRepository: jest.Mocked<Repository<Domain>>;
  let userRepository: jest.Mocked<Repository<User>>;

  const mockDomain: Partial<Domain> = {
    id: 'domain-123',
    name: 'Commerce International',
    status: DomainStatus.ACTIVE,
    maxStudents: 50,
    price: 500000,
  };

  const mockUser: Partial<User> = {
    id: 'user-123',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
  };

  const mockEnrollment: Partial<Enrollment> = {
    id: 'enrollment-123',
    user: mockUser as User,
    domain: mockDomain as Domain,
    status: EnrollmentStatus.ACTIVE,
    paymentStatus: PaymentStatus.PENDING,
    progress: 0,
    enrollmentDate: new Date(),
  } as Partial<Enrollment>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnrollmentService,
        {
          provide: getRepositoryToken(Enrollment),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            findAndCount: jest.fn(),
            softDelete: jest.fn(),
            count: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Domain),
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<EnrollmentService>(EnrollmentService);
    enrollmentRepository = module.get(getRepositoryToken(Enrollment));
    domainRepository = module.get(getRepositoryToken(Domain));
    userRepository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const userId = 'user-123';
    const dto = { domainId: 'domain-123', status: EnrollmentStatus.ACTIVE };

    it('should create enrollment successfully', async () => {
      domainRepository.findOne.mockResolvedValue(mockDomain as Domain);
      userRepository.findOne.mockResolvedValue(mockUser as User);
      enrollmentRepository.findOne.mockResolvedValue(null);
      enrollmentRepository.count.mockResolvedValue(10);
      enrollmentRepository.create.mockReturnValue(mockEnrollment as Enrollment);
      enrollmentRepository.save.mockResolvedValue(mockEnrollment as Enrollment);

      const result = await service.create(userId, dto);

      expect(enrollmentRepository.create).toHaveBeenCalled();
      expect(result).toHaveProperty('id');
    });

    it('should throw NotFoundException if domain not found', async () => {
      domainRepository.findOne.mockResolvedValue(null);

      await expect(service.create(userId, dto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw BadRequestException if domain is archived', async () => {
      domainRepository.findOne.mockResolvedValue({
        ...mockDomain,
        status: DomainStatus.ARCHIVED,
      } as Domain);

      await expect(service.create(userId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw ConflictException if already enrolled', async () => {
      domainRepository.findOne.mockResolvedValue(mockDomain as Domain);
      userRepository.findOne.mockResolvedValue(mockUser as User);
      enrollmentRepository.findOne.mockResolvedValue(
        mockEnrollment as Enrollment,
      );

      await expect(service.create(userId, dto)).rejects.toThrow(
        ConflictException,
      );
    });

    it('should throw BadRequestException if domain is at capacity', async () => {
      domainRepository.findOne.mockResolvedValue({
        ...mockDomain,
        maxStudents: 50,
      } as Domain);
      userRepository.findOne.mockResolvedValue(mockUser as User);
      enrollmentRepository.findOne.mockResolvedValue(null);
      enrollmentRepository.count.mockResolvedValue(50);

      await expect(service.create(userId, dto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findAll', () => {
    it('should return paginated enrollments', async () => {
      enrollmentRepository.findAndCount.mockResolvedValue([
        [mockEnrollment as Enrollment],
        1,
      ]);

      const result = await service.findAll();

      expect(result.enrollments).toHaveLength(1);
      expect(result.total).toBe(1);
    });

    it('should filter by status', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        relations: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };
      (enrollmentRepository.findAndCount as jest.Mock).mockImplementation(
        () => {
          throw new Error('Should use findAndCount');
        },
      );
    });
  });

  describe('findByUser', () => {
    const userId = 'user-123';

    it('should return user enrollments', async () => {
      enrollmentRepository.find.mockResolvedValue([
        mockEnrollment as Enrollment,
      ]);

      const result = await service.findByUser(userId);

      expect(result).toHaveLength(1);
      expect(enrollmentRepository.find).toHaveBeenCalledWith({
        where: { user: { id: userId } },
        relations: ['domain', 'domain.formateurs', 'certificates'],
        order: { enrollmentDate: 'DESC' },
      });
    });
  });

  describe('findOne', () => {
    const enrollmentId = 'enrollment-123';

    it('should return enrollment if found', async () => {
      enrollmentRepository.findOne.mockResolvedValue(
        mockEnrollment as Enrollment,
      );

      const result = await service.findOne(enrollmentId);

      expect(result).toEqual(mockEnrollment);
    });

    it('should throw NotFoundException if enrollment not found', async () => {
      enrollmentRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(enrollmentId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    const enrollmentId = 'enrollment-123';
    const updateDto = { status: EnrollmentStatus.COMPLETED };

    it('should update enrollment successfully', async () => {
      enrollmentRepository.findOne.mockResolvedValue(
        mockEnrollment as Enrollment,
      );
      enrollmentRepository.save.mockResolvedValue({
        ...mockEnrollment,
        ...updateDto,
      } as Enrollment);

      const result = await service.update(enrollmentId, updateDto);

      expect(enrollmentRepository.save).toHaveBeenCalled();
      expect(result.status).toBe(EnrollmentStatus.COMPLETED);
    });
  });

  describe('remove', () => {
    const enrollmentId = 'enrollment-123';

    it('should soft delete enrollment successfully', async () => {
      enrollmentRepository.findOne.mockResolvedValue(
        mockEnrollment as Enrollment,
      );
      enrollmentRepository.softDelete.mockResolvedValue({ affected: 1 } as any);

      await service.remove(enrollmentId);

      expect(enrollmentRepository.softDelete).toHaveBeenCalledWith(
        enrollmentId,
      );
    });
  });

  describe('findByDomain', () => {
    const domainId = 'domain-123';

    it('should return enrollments by domain', async () => {
      enrollmentRepository.find.mockResolvedValue([
        mockEnrollment as Enrollment,
      ]);

      const result = await service.findByDomain(domainId);

      expect(result).toHaveLength(1);
      expect(enrollmentRepository.find).toHaveBeenCalledWith({
        where: { domain: { id: domainId } },
        relations: ['user'],
        order: { enrollmentDate: 'DESC' },
      });
    });
  });

  describe('getStats', () => {
    it('should return enrollment statistics', async () => {
      const mockQueryBuilder = {
        where: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        setParameters: jest.fn().mockReturnThis(),
        getRawOne: jest.fn().mockResolvedValue({
          total: '100',
          active: '50',
          completed: '30',
        }),
      };
      enrollmentRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await service.getStats();

      expect(result).toHaveProperty('total');
    });
  });
});
