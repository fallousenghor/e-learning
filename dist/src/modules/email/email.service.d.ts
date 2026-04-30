import { ConfigService } from '@nestjs/config';
export interface EmailTemplate {
    to: string;
    subject: string;
    html: string;
}
export declare class EmailService {
    private configService;
    private readonly logger;
    private readonly apiKey;
    private readonly fromEmail;
    private readonly isDev;
    constructor(configService: ConfigService);
    send(template: EmailTemplate): Promise<void>;
    generatePasswordResetTemplate(resetLink: string, userName: string): string;
    generateWelcomeTemplate(userName: string): string;
    generateEnrollmentConfirmationTemplate(userName: string, domainName: string): string;
    generateAssignmentGradedTemplate(userName: string, courseName: string, score: number, feedback: string): string;
    generateCertificateTemplate(userName: string, domainName: string, certificateUrl: string): string;
}
