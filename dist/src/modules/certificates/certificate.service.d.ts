import { Repository } from 'typeorm';
import { Certificate } from '../../database/entities/certificate.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { CertificateType, UserRole } from '../../utils/enums';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { NotificationService } from '../notifications/notification.service';
import { CertificateItemDto } from './dto/certificate-item.dto';
import { RenderCertificateDto } from './dto/render-certificate.dto';
export declare class CertificateService {
    private certificateRepository;
    private enrollmentRepository;
    private cloudinaryService;
    private notificationService;
    constructor(certificateRepository: Repository<Certificate>, enrollmentRepository: Repository<Enrollment>, cloudinaryService: CloudinaryService, notificationService: NotificationService);
    generateCertificate(userId: string, domainId: string, enrollmentId: string, type?: CertificateType): Promise<Certificate>;
    findByUser(userId: string): Promise<CertificateItemDto[]>;
    findAll(): Promise<CertificateItemDto[]>;
    private mapCertificatesToItems;
    verify(token: string): Promise<Certificate | null>;
    findOne(id: string): Promise<Certificate>;
    findOneForUser(id: string, requestingUserId: string, requestingUserRole: UserRole): Promise<Certificate>;
    previewCertificate(id: string): Promise<{
        html: string;
        fileName: string;
    }>;
    revoke(id: string): Promise<void>;
    downloadCertificate(id: string): Promise<Buffer>;
    previewCertificateFromPayload(payload: RenderCertificateDto): Promise<{
        html: string;
        fileName: string;
    }>;
    downloadCertificateFromPayload(payload: RenderCertificateDto): Promise<Buffer>;
    generateCertificatePDF(certificate: Certificate): Promise<Buffer>;
    private generateCertificatePdfFromTemplate;
    generateCertificateHTML(certificate: Certificate): string;
    private renderCertificateHtml;
}
