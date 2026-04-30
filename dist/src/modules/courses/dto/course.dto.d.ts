import { CourseStatus } from '../../../utils/enums';
export declare class CreateCourseDto {
    title: string;
    description?: string;
    orderIndex?: number;
    durationHours?: number;
    status?: CourseStatus;
    domainId: string;
    formateurId?: string;
}
export declare class UpdateCourseDto {
    title?: string;
    description?: string;
    orderIndex?: number;
    durationHours?: number;
    status?: CourseStatus;
}
