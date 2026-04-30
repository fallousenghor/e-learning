import { CertificateService } from './certificate.service';
import { UserRole } from '../../utils/enums';
import { Response } from 'express';
export declare class CertificateController {
    private readonly certificateService;
    constructor(certificateService: CertificateService);
    findByUser(currentUserId: string, currentUserRole: UserRole, userId?: string): Promise<import("./dto").CertificateItemDto[]>;
    verify(token: string): Promise<import("../../database/entities").Certificate | null>;
    findByUserLegacy(userId: string): Promise<import("./dto").CertificateItemDto[]>;
    findOne(id: string, currentUserId: string, currentUserRole: UserRole): Promise<import("../../database/entities").Certificate>;
    preview(id: string, currentUserId: string, currentUserRole: UserRole): Promise<{
        html: string;
        fileName: string;
    }>;
    generate(query: {
        userId: string;
        domainId: string;
        enrollmentId: string;
    }): Promise<import("../../database/entities").Certificate>;
    download(id: string, currentUserId: string, currentUserRole: UserRole, res: Response): Promise<void>;
    revoke(id: string): Promise<void>;
}
