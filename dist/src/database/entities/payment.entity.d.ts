import { BaseEntityClass } from './base.entity';
import { PaymentStatus, PaymentMethod } from '../../utils/enums';
import { User } from './user.entity';
import { Enrollment } from './enrollment.entity';
export declare class Payment extends BaseEntityClass {
    amount: number;
    currency: string;
    status: PaymentStatus;
    paymentMethod: PaymentMethod;
    transactionId: string;
    referenceNumber: string;
    user: User;
    enrollment: Enrollment;
}
