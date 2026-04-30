import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { Payment } from '../../database/entities/payment.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Domain } from '../../database/entities/domain.entity';
import { User } from '../../database/entities/user.entity';
import { PaymentMethod } from '../../utils/enums';
export declare class PaymentService {
    private paymentRepository;
    private enrollmentRepository;
    private domainRepository;
    private userRepository;
    private configService;
    private stripe;
    constructor(paymentRepository: Repository<Payment>, enrollmentRepository: Repository<Enrollment>, domainRepository: Repository<Domain>, userRepository: Repository<User>, configService: ConfigService);
    initiatePayment(userId: string, enrollmentId: string, method?: PaymentMethod): Promise<{
        checkoutUrl: string;
        paymentId: string;
    }>;
    handleWebhook(payload: Buffer, signature: string): Promise<void>;
    markAsCompleted(paymentId: string, transactionId: string): Promise<void>;
    markAsFailed(paymentId: string): Promise<void>;
    markAsRefunded(paymentId: string): Promise<void>;
    findByUser(userId: string): Promise<Payment[]>;
    findAll(page?: number, limit?: number): Promise<{
        payments: Payment[];
        total: number;
    }>;
    refundPayment(paymentId: string): Promise<void>;
}
