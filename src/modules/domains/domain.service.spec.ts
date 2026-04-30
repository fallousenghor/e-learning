import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DomainService } from './domain.service';
import { Domain } from '../../database/entities/domain.entity';
import { DomainStatus } from '../../utils/enums';

describe('DomainService', () => {
  let service: DomainService;
  let domainRepository: jest.Mocked<Repository<Domain>>;

  const mockDomain: Partial<Domain> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    name: 'Commerce International',
    slug: 'commerce-international',
    description: 'Learn international trade',
    status: DomainStatus.ACTIVE,
    durationMonths: 6,
    price: 500000,
    maxStudents: 50,
  } as Partial<Domain>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DomainService,
        {
          provide: getRepositoryToken(Domain),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            softDelete: jest.fn(),
            count: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<DomainService>(DomainService);
    domainRepository = module.get(getRepositoryToken(Domain));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const domainDto = {
      name: 'New Domain',
      slug: 'new-domain',
      description: 'A new domain',
      price: 100000,
    };

    it('should create a new domain', async () => {
      domainRepository.create.mockReturnValue(domainDto as Domain);
      domainRepository.save.mockResolvedValue(domainDto as Domain);

      const result = await service.create(domainDto);

      expect(domainRepository.create).toHaveBeenCalledWith(domainDto);
      expect(domainRepository.save).toHaveBeenCalled();
      expect(result).toHaveProperty('name');
    });
  });

  describe('findAll', () => {
    it('should return paginated domains', async () => {
      const mockDomains = [mockDomain];
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockDomains, 1]),
      };
      domainRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await service.findAll();

      expect(result.data).toEqual(mockDomains);
      expect(result.total).toBe(1);
    });

    it('should filter domains by status', async () => {
      const mockQueryBuilder = {
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };
      domainRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      await service.findAll('ACTIVE');

      expect(mockQueryBuilder.andWhere).toHaveBeenCalledWith(
        'domain.status = :status',
        expect.objectContaining({ status: 'ACTIVE' }),
      );
    });
  });

  describe('findOne', () => {
    const domainId = '123e4567-e89b-12d3-a456-426614174000';

    it('should return domain if found', async () => {
      domainRepository.findOne.mockResolvedValue(mockDomain as Domain);

      const result = await service.findOne(domainId);

      expect(result).toEqual(mockDomain);
    });

    it('should throw NotFoundException if domain not found', async () => {
      domainRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne(domainId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findBySlug', () => {
    const slug = 'commerce-international';

    it('should return domain by slug', async () => {
      domainRepository.findOne.mockResolvedValue(mockDomain as Domain);

      const result = await service.findBySlug(slug);

      expect(result).toEqual(mockDomain);
      expect(domainRepository.findOne).toHaveBeenCalledWith({
        where: { slug },
      });
    });
  });

  describe('update', () => {
    const domainId = '123e4567-e89b-12d3-a456-426614174000';
    const updateDto = { name: 'Updated Domain' };

    it('should update domain successfully', async () => {
      domainRepository.findOne.mockResolvedValue(mockDomain as Domain);
      domainRepository.save.mockResolvedValue({
        ...mockDomain,
        ...updateDto,
      } as Domain);

      const result = await service.update(domainId, updateDto);

      expect(domainRepository.save).toHaveBeenCalled();
      expect(result.name).toBe('Updated Domain');
    });
  });

  describe('remove', () => {
    const domainId = '123e4567-e89b-12d3-a456-426614174000';

    it('should soft delete domain successfully', async () => {
      domainRepository.findOne.mockResolvedValue(mockDomain as Domain);
      domainRepository.softDelete.mockResolvedValue({ affected: 1 } as any);

      await service.remove(domainId);

      expect(domainRepository.softDelete).toHaveBeenCalledWith(domainId);
    });
  });

  describe('count', () => {
    it('should return total domain count', async () => {
      domainRepository.count.mockResolvedValue(20);

      const result = await service.count();

      expect(result).toBe(20);
    });
  });
});
