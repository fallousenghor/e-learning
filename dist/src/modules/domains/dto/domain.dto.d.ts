import { DomainStatus, LearningMode } from '../../../utils/enums';
export declare class CreateDomainDto {
    name: string;
    slug: string;
    description?: string;
    imageUrl?: string;
    durationMonths?: number;
    price?: number;
    maxStudents?: number;
    status?: DomainStatus;
    availableLearningModes?: LearningMode[];
    prerequisites?: string;
    targetAudience?: string;
    careerOutcomes?: string;
    formateurLeadId?: string;
    formateurIds?: string[];
}
export declare class UpdateDomainDto {
    name?: string;
    slug?: string;
    description?: string;
    imageUrl?: string;
    durationMonths?: number;
    price?: number;
    maxStudents?: number;
    status?: DomainStatus;
    availableLearningModes?: LearningMode[];
    prerequisites?: string;
    targetAudience?: string;
    careerOutcomes?: string;
    formateurLeadId?: string;
    formateurIds?: string[];
}
