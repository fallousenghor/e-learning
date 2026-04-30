import { LessonContentType, LessonStatus } from '../../../utils/enums';
export declare class CreateLessonDto {
    title: string;
    contentType: LessonContentType;
    content?: string;
    videoUrl?: string;
    liveSessionUrl?: string;
    presentielLocation?: string;
    durationMinutes?: number;
    orderIndex?: number;
    courseId: string;
    unlockAfterLessonId?: string;
    isLocked?: boolean;
    status?: LessonStatus;
    publishedAt?: string;
}
export declare class UpdateLessonDto {
    title?: string;
    contentType?: LessonContentType;
    content?: string;
    videoUrl?: string;
    liveSessionUrl?: string;
    presentielLocation?: string;
    durationMinutes?: number;
    orderIndex?: number;
    isLocked?: boolean;
    unlockAfterLessonId?: string;
    courseId?: string;
    status?: LessonStatus;
    publishedAt?: string;
}
