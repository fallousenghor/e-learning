import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserService } from './user.service';
import { User } from '../../database/entities/user.entity';
import { UserRole, UserStatus } from '../../utils/enums';

describe('UserService', () => {
  let service: UserService;
  let userRepository: jest.Mocked<Repository<User>>;

  const mockUser: Partial<User> = {
    id: '123e4567-e89b-12d3-a456-426614174000',
    email: 'test@example.com',
    firstName: 'John',
    lastName: 'Doe',
    role: UserRole.APPRENANT,
    status: UserStatus.ACTIVE,
  } as Partial<User>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
            find: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
            softDelete: jest.fn(),
            count: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userRepository = module.get(getRepositoryToken(User));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findById', () => {
    const userId = '123e4567-e89b-12d3-a456-426614174000';

    it('should return user if found', async () => {
      userRepository.findOne.mockResolvedValue(mockUser as User);

      const result = await service.findById(userId);

      expect(result).toEqual(mockUser);
      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: userId },
      });
    });

    it('should return null if user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      const result = await service.findById(userId);

      expect(result).toBeNull();
    });
  });

  describe('findByEmail', () => {
    const email = 'test@example.com';

    it('should return user if found by email', async () => {
      userRepository.findOne.mockResolvedValue(mockUser as User);

      const result = await service.findByEmail(email);

      expect(result).toEqual(mockUser);
      expect(userRepository.findOne).toHaveBeenCalledWith({ where: { email } });
    });

    it('should return null if user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      const result = await service.findByEmail(email);

      expect(result).toBeNull();
    });
  });

  describe('findAll', () => {
    it('should return paginated users', async () => {
      const mockUsers = [mockUser];
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockUsers, 1]),
      };
      userRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      const result = await service.findAll(1, 20);

      expect(result.data).toEqual(mockUsers);
      expect(result.total).toBe(1);
    });

    it('should filter users by search term', async () => {
      const mockUsers = [mockUser];
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([mockUsers, 1]),
      };
      userRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      await service.findAll(1, 20, 'John');

      expect(mockQueryBuilder.andWhere).toHaveBeenCalled();
    });

    it('should use default pagination values', async () => {
      const mockQueryBuilder = {
        andWhere: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[], 0]),
      };
      userRepository.createQueryBuilder.mockReturnValue(
        mockQueryBuilder as any,
      );

      await service.findAll();

      expect(mockQueryBuilder.skip).toHaveBeenCalledWith(0);
      expect(mockQueryBuilder.take).toHaveBeenCalledWith(20);
    });
  });

  describe('create', () => {
    const userData = {
      email: 'new@example.com',
      firstName: 'New',
      lastName: 'User',
      role: UserRole.APPRENANT,
    };

    it('should create a new user', async () => {
      userRepository.create.mockReturnValue(userData as User);
      userRepository.save.mockResolvedValue(userData as User);

      const result = await service.create(userData);

      expect(userRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          learningMode: 'ONLINE',
          status: 'INACTIVE',
        }),
      );
      expect(userRepository.save).toHaveBeenCalled();
      expect(result).toHaveProperty('email');
    });

    it('should throw BadRequestException if email already exists', async () => {
      userRepository.findOne.mockResolvedValue(mockUser as User);

      await expect(service.create(userData)).rejects.toThrow(
        'Email already registered',
      );
    });

    it('should throw BadRequestException if email is missing', async () => {
      await expect(service.create({})).rejects.toThrow('Email is required');
    });
  });

  describe('update', () => {
    const userId = '123e4567-e89b-12d3-a456-426614174000';
    const updateDto = { firstName: 'Updated' };

    it('should update user successfully', async () => {
      userRepository.findOne.mockResolvedValue(mockUser as User);
      userRepository.save.mockResolvedValue({
        ...mockUser,
        ...updateDto,
      } as User);

      const result = await service.update(userId, updateDto);

      expect(userRepository.save).toHaveBeenCalled();
      expect(result.firstName).toBe('Updated');
    });

    it('should throw NotFoundException if user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.update(userId, updateDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove', () => {
    const userId = '123e4567-e89b-12d3-a456-426614174000';

    it('should soft delete user successfully', async () => {
      userRepository.findOne.mockResolvedValue(mockUser as User);
      userRepository.softDelete.mockResolvedValue({ affected: 1 } as any);

      await service.remove(userId);

      expect(userRepository.softDelete).toHaveBeenCalledWith(userId);
    });

    it('should throw NotFoundException if user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      await expect(service.remove(userId)).rejects.toThrow(NotFoundException);
    });
  });

  describe('count', () => {
    it('should return total user count', async () => {
      userRepository.count.mockResolvedValue(100);

      const result = await service.count();

      expect(result).toBe(100);
    });
  });
});
