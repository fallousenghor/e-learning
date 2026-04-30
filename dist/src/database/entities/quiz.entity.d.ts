import { BaseEntityClass } from './base.entity';
import { Lesson } from './lesson.entity';
import { Question } from './question.entity';
export declare class Quiz extends BaseEntityClass {
    title: string;
    totalQuestions: number;
    passingScore: number;
    timeLimitMinutes: number;
    randomize: boolean;
    showFeedback: boolean;
    lesson: Lesson;
    questions: Question[];
}
