import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Domain } from '../../database/entities/domain.entity';
import { User } from '../../database/entities/user.entity';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
import { EnrollmentStatus, PaymentStatus } from '../../utils/enums';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  private countsTowardsCurrentStudents(status: EnrollmentStatus): boolean {
    return (
      status !== EnrollmentStatus.CANCELED &&
      status !== EnrollmentStatus.DROPPED_OUT
    );
  }

   async create(userId: string, dto: CreateEnrollmentDto): Promise<Enrollment> {
     // Check domain exists
     const domain = await this.domainRepository.findOne({
       where: { id: dto.domainId },
     });
     if (!domain) {
       throw new NotFoundException('Domain not found');
     }

     if (domain.status === 'ARCHIVED') {
       throw new BadRequestException('Cannot enroll in archived domain');
     }

     // Check user exists
     const user = await this.userRepository.findOne({ where: { id: userId } });
     if (!user) {
       throw new NotFoundException('User not found');
     }

     // Check if already enrolled
     const existing = await this.enrollmentRepository.findOne({
       where: { user: { id: userId }, domain: { id: dto.domainId } },
     });

     if (existing) {
       throw new ConflictException('Already enrolled in this domain');
     }

     // Check max students (count only ACTIVE enrollments)
     if (domain.maxStudents) {
       const count = await this.enrollmentRepository.count({
         where: {
           domain: { id: dto.domainId },
           status: EnrollmentStatus.ACTIVE,
         },
       });

       if (count >= domain.maxStudents) {
         throw new BadRequestException('Domain is at maximum capacity');
       }
     }

     const enrollment = this.enrollmentRepository.create({
       user: { id: userId },
       domain: { id: dto.domainId },
       enrollmentType: dto.enrollmentType,
       learningMode: dto.learningMode,
       promoCode: dto.promoCode,
       status: EnrollmentStatus.PENDING_PAYMENT,
       paymentStatus: PaymentStatus.PENDING,
       enrollmentDate: new Date(),
     });

     const saved = await this.enrollmentRepository.save(enrollment);

     // Keep stored counters aligned with user-facing registered students.
     if (this.countsTowardsCurrentStudents(saved.status)) {
       await this.domainRepository.increment(
         { id: dto.domainId },
         'currentStudents',
         1,
       );
     }

     return saved;
   }

  async findAll(
    page = 1,
    limit = 20,
    status?: EnrollmentStatus,
  ): Promise<{ enrollments: Enrollment[]; total: number }> {
    const where: any = {};
    if (status) {
      where.status = status;
    }

    const [enrollments, total] = await this.enrollmentRepository.findAndCount({
      where,
      relations: ['user', 'domain'],
      order: { enrollmentDate: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { enrollments, total };
  }

  async findByUser(userId: string): Promise<Enrollment[]> {
    return this.enrollmentRepository.find({
      where: { user: { id: userId } },
      relations: ['domain', 'domain.formateurs', 'certificates'],
      order: { enrollmentDate: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Enrollment> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
      relations: ['user', 'domain', 'domain.formateurs', 'certificates'],
    });

    if (!enrollment) {
      throw new NotFoundException('Enrollment not found');
    }

    return enrollment;
  }

   async update(id: string, dto: UpdateEnrollmentDto): Promise<Enrollment> {
     const enrollment = await this.findOne(id);
     const oldStatus = enrollment.status;
     const countedBefore = this.countsTowardsCurrentStudents(oldStatus);

     Object.assign(enrollment, dto);
     const saved = await this.enrollmentRepository.save(enrollment);

     // Handle currentStudents counter based on status changes
     if (dto.status) {
       const countedAfter = this.countsTowardsCurrentStudents(dto.status);
       const becameCounted = countedAfter && !countedBefore;
       const becameUncounted = !countedAfter && countedBefore;

       if (becameCounted) {
         await this.domainRepository.increment(
           { id: enrollment.domain.id },
           'currentStudents',
           1,
         );
       } else if (becameUncounted) {
         await this.domainRepository.increment(
           { id: enrollment.domain.id },
           'currentStudents',
           -1,
         );
       }
     }

     return saved;
   }

   async remove(id: string): Promise<void> {
     const enrollment = await this.findOne(id);
     const wasCounted = this.countsTowardsCurrentStudents(enrollment.status);

     await this.enrollmentRepository.softDelete(id);

     if (wasCounted) {
       await this.domainRepository.increment(
         { id: enrollment.domain.id },
         'currentStudents',
         -1,
       );
     }
   }

  async findByDomain(domainId: string): Promise<Enrollment[]> {
    return this.enrollmentRepository.find({
      where: { domain: { id: domainId } },
      relations: ['user'],
      order: { enrollmentDate: 'DESC' },
    });
  }

   async getStats(domainId?: string): Promise<any> {
     const query = this.enrollmentRepository.createQueryBuilder('enrollment');

     if (domainId) {
       query.where('enrollment.domainId = :domainId', { domainId });
     }

     const stats = await query
       .select('COUNT(*)', 'total')
       .addSelect(
         'SUM(CASE WHEN enrollment.status = :active THEN 1 ELSE 0 END)',
         'active',
       )
       .addSelect(
         'SUM(CASE WHEN enrollment.status = :completed THEN 1 ELSE 0 END)',
         'completed',
       )
       .addSelect(
         'SUM(CASE WHEN enrollment.status = :suspended THEN 1 ELSE 0 END)',
         'suspended',
       )
       .addSelect(
         'SUM(CASE WHEN enrollment.status = :canceled THEN 1 ELSE 0 END)',
         'canceled',
       )
       .addSelect(
         'SUM(CASE WHEN enrollment.payment_status = :paid THEN 1 ELSE 0 END)',
         'paid',
       )
       .addSelect('AVG(enrollment.progress)', 'avgProgress')
       .setParameters({
         active: EnrollmentStatus.ACTIVE,
         completed: EnrollmentStatus.COMPLETED,
         suspended: EnrollmentStatus.SUSPENDED,
         canceled: EnrollmentStatus.CANCELED,
         paid: PaymentStatus.COMPLETED,
       })
       .getRawOne();

     return stats;
   }

   async syncDomainCurrentStudents(): Promise<{ updated: number }> {
     const domains = await this.domainRepository.find();
     let updated = 0;

     for (const domain of domains) {
       const registeredCount = await this.enrollmentRepository.count({
         where: [
           { domain: { id: domain.id }, status: EnrollmentStatus.PENDING_PAYMENT },
           { domain: { id: domain.id }, status: EnrollmentStatus.ACTIVE },
           { domain: { id: domain.id }, status: EnrollmentStatus.COMPLETED },
           { domain: { id: domain.id }, status: EnrollmentStatus.SUSPENDED },
           { domain: { id: domain.id }, status: EnrollmentStatus.GRADUATED },
         ],
       });

       if (domain.currentStudents !== registeredCount) {
         domain.currentStudents = registeredCount;
         await this.domainRepository.save(domain);
         updated++;
       }
     }

     return { updated };
   }
 }
