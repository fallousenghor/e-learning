import { EnrollmentService } from './enrollment.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
export declare class EnrollmentController {
    private readonly enrollmentService;
    constructor(enrollmentService: EnrollmentService);
    create(userId: string, dto: CreateEnrollmentDto): Promise<import("../../database/entities").Enrollment>;
    findAll(page?: number, limit?: number, status?: string): Promise<{
        enrollments: import("../../database/entities").Enrollment[];
        total: number;
    }>;
    findByUser(userId: string): Promise<import("../../database/entities").Enrollment[]>;
    findOne(id: string): Promise<import("../../database/entities").Enrollment>;
    update(id: string, dto: UpdateEnrollmentDto): Promise<import("../../database/entities").Enrollment>;
    remove(id: string): Promise<void>;
    findByDomain(domainId: string): Promise<import("../../database/entities").Enrollment[]>;
    getStats(domainId?: string): Promise<any>;
}
