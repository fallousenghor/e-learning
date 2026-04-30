import { Request } from 'express';
import { PaymentService } from './payment.service';
import { PaymentMethod } from '../../utils/enums';
interface RequestWithRawBody extends Request {
    rawBody: Buffer;
}
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    initiatePayment(body: {
        enrollmentId: string;
        method?: PaymentMethod;
    }, userId: string): Promise<{
        checkoutUrl: string;
        paymentId: string;
    }>;
    handleWebhook(request: RequestWithRawBody, signature: string): Promise<void>;
    findByUser(userId: string): Promise<import("../../database/entities").Payment[]>;
    findAll(page?: number, limit?: number): Promise<{
        payments: import("../../database/entities").Payment[];
        total: number;
    }>;
    refundPayment(paymentId: string): Promise<void>;
}
export {};
