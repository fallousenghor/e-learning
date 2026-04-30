import { Repository } from 'typeorm';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Domain } from '../../database/entities/domain.entity';
import { User } from '../../database/entities/user.entity';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
import { EnrollmentStatus } from '../../utils/enums';
export declare class EnrollmentService {
    private enrollmentRepository;
    private domainRepository;
    private userRepository;
    constructor(enrollmentRepository: Repository<Enrollment>, domainRepository: Repository<Domain>, userRepository: Repository<User>);
    private countsTowardsCurrentStudents;
    create(userId: string, dto: CreateEnrollmentDto): Promise<Enrollment>;
    findAll(page?: number, limit?: number, status?: EnrollmentStatus): Promise<{
        enrollments: Enrollment[];
        total: number;
    }>;
    findByUser(userId: string): Promise<Enrollment[]>;
    findOne(id: string): Promise<Enrollment>;
    update(id: string, dto: UpdateEnrollmentDto): Promise<Enrollment>;
    remove(id: string): Promise<void>;
    findByDomain(domainId: string): Promise<Enrollment[]>;
    getStats(domainId?: string): Promise<any>;
    syncDomainCurrentStudents(): Promise<{
        updated: number;
    }>;
}
