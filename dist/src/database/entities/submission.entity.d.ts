import { BaseEntityClass } from './base.entity';
import { SubmissionStatus } from '../../utils/enums';
import { Lesson } from './lesson.entity';
import { User } from './user.entity';
export declare class Submission extends BaseEntityClass {
    fileUrl: string;
    submittedAt: Date;
    score: number;
    feedback: string;
    status: SubmissionStatus;
    maxAttempts: number;
    attemptsCount: number;
    lesson: Lesson;
    user: User;
    gradedBy: User;
    gradedAt: Date;
}
