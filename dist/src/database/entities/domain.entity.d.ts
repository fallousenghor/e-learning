import { BaseEntityClass } from './base.entity';
import { DomainStatus, LearningMode } from '../../utils/enums';
import { User } from './user.entity';
import { Course } from './course.entity';
import { Enrollment } from './enrollment.entity';
import { Certificate } from './certificate.entity';
export declare class Domain extends BaseEntityClass {
    name: string;
    slug: string;
    description: string;
    imageUrl: string;
    durationMonths: number;
    price: number;
    maxStudents: number;
    currentStudents: number;
    status: DomainStatus;
    availableLearningModes: LearningMode[];
    prerequisites: string;
    targetAudience: string;
    careerOutcomes: string;
    formateurLead: User;
    formateurs: User[];
    courses: Course[];
    enrollments: Enrollment[];
    certificates: Certificate[];
}
