import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { CertificateService } from './certificate.service';
import { Certificate } from '../../database/entities/certificate.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { NotificationService } from '../notifications/notification.service';
import {
  CertificateType,
  CertificateStatus,
  EnrollmentStatus,
} from '../../utils/enums';

describe('CertificateService', () => {
  let service: CertificateService;
  let certificateRepository: any;
  let enrollmentRepository: any;
  let notificationService: any;

  const mockCertificate: any = {
    id: 'cert-1',
    certificateNumber: 'XXE-2026-ABC123',
    verificationToken: 'token-123',
    type: CertificateType.SUCCESS,
    status: CertificateStatus.ISSUED,
    issuedAt: new Date(),
    finalScore: 85,
    internshipValidated: true,
    projectDefended: true,
    user: { id: 'user-1', firstName: 'John', lastName: 'Doe' },
    domain: { id: 'domain-1', name: 'Commerce International' },
    enrollment: { id: 'enrollment-1' },
  };

  const mockEnrollment: any = {
    id: 'enrollment-1',
    user: { id: 'user-1', firstName: 'John' },
    domain: { id: 'domain-1', name: 'Commerce International' },
    status: EnrollmentStatus.COMPLETED,
    progress: 100,
    certificateIssued: false,
    internshipValidated: true,
    finalProjectDefended: true,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CertificateService,
        {
          provide: getRepositoryToken(Certificate),
          useValue: {
            create: jest.fn((dto) => dto),
            save: jest.fn((dto) => ({ ...dto, id: 'cert-1' })),
            findOne: jest.fn(),
            find: jest.fn(),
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
          provide: CloudinaryService,
          useValue: {},
        },
        {
          provide: NotificationService,
          useValue: {
            create: jest.fn().mockResolvedValue({}),
          },
        },
      ],
    }).compile();

    service = module.get<CertificateService>(CertificateService);
    certificateRepository = module.get(getRepositoryToken(Certificate));
    enrollmentRepository = module.get(getRepositoryToken(Enrollment));
    notificationService = module.get(NotificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateCertificate', () => {
    it('should generate a certificate for eligible student', async () => {
      enrollmentRepository.findOne.mockResolvedValue(mockEnrollment);
      certificateRepository.findOne.mockResolvedValue(null);

      const result = await service.generateCertificate(
        'user-1',
        'domain-1',
        'enrollment-1',
      );

      expect(result).toHaveProperty('certificateNumber');
      expect(result).toHaveProperty('verificationToken');
      expect(result.type).toBe(CertificateType.SUCCESS);
      expect(certificateRepository.save).toHaveBeenCalled();
      expect(enrollmentRepository.update).toHaveBeenCalledWith('enrollment-1', {
        certificateIssued: true,
      });
      expect(notificationService.create).toHaveBeenCalled();
    });

    it('should throw if enrollment not found', async () => {
      enrollmentRepository.findOne.mockResolvedValue(null);

      await expect(
        service.generateCertificate('user-1', 'domain-1', 'nonexistent'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw if student has not completed formation', async () => {
      enrollmentRepository.findOne.mockResolvedValue({
        ...mockEnrollment,
        status: EnrollmentStatus.ACTIVE,
        progress: 50,
      });

      await expect(
        service.generateCertificate('user-1', 'domain-1', 'enrollment-1'),
      ).rejects.toThrow("L'apprenant n'a pas terminé sa formation");
    });

    it('should return existing certificate if already exists', async () => {
      enrollmentRepository.findOne.mockResolvedValue(mockEnrollment);
      certificateRepository.findOne.mockResolvedValue(mockCertificate);

      const result = await service.generateCertificate(
        'user-1',
        'domain-1',
        'enrollment-1',
      );

      expect(result).toBe(mockCertificate);
      expect(certificateRepository.save).not.toHaveBeenCalled();
    });
  });

  describe('findByUser', () => {
    it('should return certificates for a user', async () => {
      certificateRepository.find.mockResolvedValue([mockCertificate]);

      const result = await service.findByUser('user-1');

      expect(result).toHaveLength(1);
      expect(certificateRepository.find).toHaveBeenCalledWith({
        where: { user: { id: 'user-1' } },
        relations: ['domain', 'user'],
        order: { issuedAt: 'DESC' },
      });
    });
  });

  describe('verify', () => {
    it('should return certificate for valid token', async () => {
      certificateRepository.findOne.mockResolvedValue(mockCertificate);

      const result = await service.verify('token-123');

      expect(result).toBe(mockCertificate);
      expect(certificateRepository.findOne).toHaveBeenCalledWith({
        where: { verificationToken: 'token-123' },
        relations: ['user', 'domain'],
      });
    });

    it('should return null for invalid token', async () => {
      certificateRepository.findOne.mockResolvedValue(null);

      const result = await service.verify('invalid-token');

      expect(result).toBeNull();
    });
  });

  describe('findOne', () => {
    it('should return certificate by id', async () => {
      certificateRepository.findOne.mockResolvedValue(mockCertificate);

      const result = await service.findOne('cert-1');

      expect(result).toBe(mockCertificate);
    });

    it('should throw NotFoundException if not found', async () => {
      certificateRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('revoke', () => {
    it('should revoke a certificate', async () => {
      await service.revoke('cert-1');

      expect(certificateRepository.update).toHaveBeenCalledWith('cert-1', {
        status: CertificateStatus.REVOKED,
      });
    });
  });

  describe('generateCertificateHTML', () => {
    it('should generate HTML for a certificate', () => {
      const html = service.generateCertificateHTML(mockCertificate);

      expect(html).toContain('CERTIFICAT');
      expect(html).toContain('XAM XAM ELITE');
      expect(html).toContain('John Doe');
      expect(html).toContain('Commerce International');
      expect(html).toContain('85%');
      expect(html).toContain(mockCertificate.certificateNumber);
      expect(html).toContain(mockCertificate.verificationToken);
    });
  });
});
