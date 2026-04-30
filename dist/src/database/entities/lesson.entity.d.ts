import { BaseEntityClass } from './base.entity';
import { LessonContentType, LessonStatus } from '../../utils/enums';
import { Course } from './course.entity';
import { Quiz } from './quiz.entity';
import { Submission } from './submission.entity';
import { Progress } from './progress.entity';
export declare class Lesson extends BaseEntityClass {
    title: string;
    contentType: LessonContentType;
    content: string;
    videoUrl: string;
    liveSessionUrl: string;
    presentielLocation: string;
    durationMinutes: number;
    orderIndex: number;
    status: LessonStatus;
    publishedAt: Date | null;
    scheduledAt: Date;
    deadline: Date;
    isLocked: boolean;
    unlockAfterLessonId: string;
    viewCount: number;
    attachmentUrls: string[];
    course: Course;
    quiz: Quiz;
    submissions: Submission[];
    progress: Progress[];
}
