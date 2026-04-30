import { EnrollmentType, LearningMode } from '../../../utils/enums';
export declare class CreateEnrollmentDto {
    domainId: string;
    enrollmentType?: EnrollmentType;
    learningMode?: LearningMode;
    promoCode?: string;
}
export declare class UpdateEnrollmentDto {
    status?: string;
    notes?: string;
    internshipValidated?: boolean;
    finalProjectDefended?: boolean;
}
