import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaymentService } from './payment.service';
import { Payment } from '../../database/entities/payment.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Domain } from '../../database/entities/domain.entity';
import { User } from '../../database/entities/user.entity';
import {
  PaymentStatus,
  PaymentMethod,
  EnrollmentStatus,
} from '../../utils/enums';

jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => ({
    checkout: {
      sessions: {
        create: jest.fn().mockResolvedValue({
          id: 'session_123',
          url: 'https://checkout.stripe.com/session_123',
        }),
      },
    },
    webhooks: {
      constructEvent: jest.fn().mockImplementation((payload, signature) => ({
        type: 'checkout.session.completed',
        data: {
          object: {
            metadata: {
              paymentId: 'payment-123',
              enrollmentId: 'enrollment-123',
            },
            id: 'session_123',
          },
        },
      })),
    },
    refunds: {
      create: jest.fn().mockResolvedValue({ id: 'refund_123' }),
    },
  }));
});

describe('PaymentService', () => {
  let service: PaymentService;
  let paymentRepository: jest.Mocked<Repository<Payment>>;
  let enrollmentRepository: jest.Mocked<Repository<Enrollment>>;

  const mockDomain: Partial<Domain> = {
    id: 'domain-123',
    name: 'Commerce International',
    price: 500000,
  };

  const mockEnrollment: Partial<Enrollment> = {
    id: 'enrollment-123',
    domain: mockDomain as Domain,
    paymentStatus: PaymentStatus.PENDING,
    status: EnrollmentStatus.ACTIVE,
  };

  const mockPayment: Partial<Payment> = {
    id: 'payment-123',
    user: { id: 'user-123' } as any,
    enrollment: mockEnrollment as Enrollment,
    amount: 500000,
    currency: 'XOF',
    status: PaymentStatus.PENDING,
    paymentMethod: PaymentMethod.STRIPE,
  } as Partial<Payment>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PaymentService,
        {
          provide: getRepositoryToken(Payment),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            findAndCount: jest.fn(),
            update: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(Enrollment),
          useValue: {
            findOne: jest.fn(),
            update: jest.fn(),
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
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('http://localhost:4200'),
          },
        },
      ],
    }).compile();

    service = module.get<PaymentService>(PaymentService);
    paymentRepository = module.get(getRepositoryToken(Payment));
    enrollmentRepository = module.get(getRepositoryToken(Enrollment));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('initiatePayment', () => {
    const userId = 'user-123';
    const enrollmentId = 'enrollment-123';

    it('should initiate payment successfully', async () => {
      enrollmentRepository.findOne.mockResolvedValue(
        mockEnrollment as Enrollment,
      );
      paymentRepository.create.mockReturnValue(mockPayment as Payment);
      paymentRepository.save.mockResolvedValue(mockPayment as Payment);
      paymentRepository.update.mockResolvedValue({ affected: 1 } as any);

      const result = await service.initiatePayment(userId, enrollmentId);

      expect(result.checkoutUrl).toBeDefined();
      expect(result.paymentId).toBeDefined();
    });

    it('should throw BadRequestException if enrollment not found', async () => {
      enrollmentRepository.findOne.mockResolvedValue(null);

      await expect(
        service.initiatePayment(userId, enrollmentId),
      ).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if already paid', async () => {
      enrollmentRepository.findOne.mockResolvedValue({
        ...mockEnrollment,
        paymentStatus: PaymentStatus.COMPLETED,
      } as Enrollment);

      await expect(
        service.initiatePayment(userId, enrollmentId),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('handleWebhook', () => {
    it('should handle checkout.session.completed event', async () => {
      const payload = Buffer.from(JSON.stringify({}));
      const signature = 'valid_signature';

      paymentRepository.findOne
        .mockResolvedValueOnce(mockPayment as Payment)
        .mockResolvedValueOnce({
          ...mockPayment,
          enrollment: mockEnrollment,
        } as Payment);
      paymentRepository.update.mockResolvedValue({ affected: 1 } as any);

      await service.handleWebhook(payload, signature);

      expect(paymentRepository.update).toHaveBeenCalled();
    });

    it('should throw BadRequestException for invalid signature', async () => {
      const payload = Buffer.from(JSON.stringify({}));
      const signature = 'invalid_signature';

      (service as any).stripe.webhooks.constructEvent = jest
        .fn()
        .mockImplementation(() => {
          throw new Error('Invalid signature');
        });

      await expect(service.handleWebhook(payload, signature)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('markAsCompleted', () => {
    const paymentId = 'payment-123';
    const transactionId = 'txn_123';

    it('should mark payment as completed', async () => {
      paymentRepository.findOne
        .mockResolvedValueOnce(mockPayment as Payment)
        .mockResolvedValueOnce({
          ...mockPayment,
          enrollment: mockEnrollment,
        } as Payment);
      paymentRepository.update.mockResolvedValue({ affected: 1 } as any);
      enrollmentRepository.update.mockResolvedValue({ affected: 1 } as any);

      await service.markAsCompleted(paymentId, transactionId);

      expect(paymentRepository.update).toHaveBeenCalledWith(paymentId, {
        status: PaymentStatus.COMPLETED,
        transactionId,
      });
    });
  });

  describe('markAsFailed', () => {
    const paymentId = 'payment-123';

    it('should mark payment as failed', async () => {
      paymentRepository.update.mockResolvedValue({ affected: 1 } as any);

      await service.markAsFailed(paymentId);

      expect(paymentRepository.update).toHaveBeenCalledWith(paymentId, {
        status: PaymentStatus.FAILED,
      });
    });
  });

  describe('markAsRefunded', () => {
    const paymentId = 'payment-123';

    it('should mark payment as refunded', async () => {
      paymentRepository.findOne.mockResolvedValue({
        ...mockPayment,
        enrollment: mockEnrollment,
      } as Payment);
      paymentRepository.update.mockResolvedValue({ affected: 1 } as any);
      enrollmentRepository.update.mockResolvedValue({ affected: 1 } as any);

      await service.markAsRefunded(paymentId);

      expect(paymentRepository.update).toHaveBeenCalledWith(paymentId, {
        status: PaymentStatus.REFUNDED,
      });
    });
  });

  describe('findByUser', () => {
    const userId = 'user-123';

    it('should return user payments', async () => {
      paymentRepository.find.mockResolvedValue([mockPayment as Payment]);

      const result = await service.findByUser(userId);

      expect(result).toHaveLength(1);
    });
  });

  describe('findAll', () => {
    it('should return paginated payments', async () => {
      paymentRepository.findAndCount.mockResolvedValue([
        [mockPayment as Payment],
        1,
      ]);

      const result = await service.findAll();

      expect(result.payments).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });

  describe('refundPayment', () => {
    const paymentId = 'payment-123';

    it('should refund payment successfully', async () => {
      paymentRepository.findOne.mockResolvedValue({
        ...mockPayment,
        status: PaymentStatus.COMPLETED,
        transactionId: 'txn_123',
        enrollment: mockEnrollment,
      } as Payment);
      paymentRepository.update.mockResolvedValue({ affected: 1 } as any);

      await service.refundPayment(paymentId);

      expect(paymentRepository.update).toHaveBeenCalled();
    });

    it('should throw BadRequestException if payment not found', async () => {
      paymentRepository.findOne.mockResolvedValue(null);

      await expect(service.refundPayment(paymentId)).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if payment not completed', async () => {
      paymentRepository.findOne.mockResolvedValue({
        ...mockPayment,
        status: PaymentStatus.PENDING,
      } as Payment);

      await expect(service.refundPayment(paymentId)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
