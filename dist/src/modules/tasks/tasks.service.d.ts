import { Repository } from 'typeorm';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Payment } from '../../database/entities/payment.entity';
import { User } from '../../database/entities/user.entity';
import { Submission } from '../../database/entities/submission.entity';
import { NotificationService } from '../notifications/notification.service';
import { EmailService } from '../email/email.service';
export declare class TasksService {
    private enrollmentRepository;
    private paymentRepository;
    private userRepository;
    private submissionRepository;
    private notificationService;
    private emailService;
    private readonly logger;
    constructor(enrollmentRepository: Repository<Enrollment>, paymentRepository: Repository<Payment>, userRepository: Repository<User>, submissionRepository: Repository<Submission>, notificationService: NotificationService, emailService: EmailService);
    checkOverdueSubmissions(): Promise<void>;
    sendPaymentReminders(): Promise<void>;
    sendWeeklyProgressReports(): Promise<void>;
    cleanupExpiredTokens(): Promise<void>;
    expireStalePayments(): Promise<void>;
    autoGenerateCertificates(): Promise<void>;
}
