import { BaseEntityClass } from './base.entity';
import { EnrollmentStatus, EnrollmentType, PaymentStatus, LearningMode } from '../../utils/enums';
import { User } from './user.entity';
import { Domain } from './domain.entity';
import { Certificate } from './certificate.entity';
export declare class Enrollment extends BaseEntityClass {
    enrollmentType: EnrollmentType;
    learningMode: LearningMode;
    enrollmentDate: Date;
    startDate: Date;
    endDate: Date;
    expectedEndDate: Date;
    status: EnrollmentStatus;
    progress: number;
    paymentStatus: PaymentStatus;
    paymentId: string;
    promoCode: string;
    discountAmount: number;
    certificateIssued: boolean;
    graduationDate: Date;
    internshipValidated: boolean;
    finalProjectDefended: boolean;
    notes: string;
    user: User;
    domain: Domain;
    certificates: Certificate[];
}
