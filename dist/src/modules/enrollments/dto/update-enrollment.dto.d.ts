import { EnrollmentStatus, PaymentStatus } from '../../../utils/enums';
export declare class UpdateEnrollmentDto {
    status?: EnrollmentStatus;
    progress?: number;
    paymentStatus?: PaymentStatus;
    paymentId?: string;
    certificateIssued?: boolean;
    startDate?: string;
    endDate?: string;
}
