import { BaseEntityClass } from './base.entity';
import { CertificateStatus, CertificateType } from '../../utils/enums';
import { User } from './user.entity';
import { Domain } from './domain.entity';
import { Enrollment } from './enrollment.entity';
export declare class Certificate extends BaseEntityClass {
    certificateNumber: string;
    type: CertificateType;
    certificateUrl: string;
    verificationToken: string;
    qrCodeUrl: string;
    issuedAt: Date;
    expiresAt: Date;
    status: CertificateStatus;
    finalScore: number;
    internshipValidated: boolean;
    projectDefended: boolean;
    user: User;
    domain: Domain;
    enrollment: Enrollment;
}
