import { BaseEntityClass } from './base.entity';
import { Quiz } from './quiz.entity';
import { User } from './user.entity';
export declare class QuizAttempt extends BaseEntityClass {
    quiz: Quiz;
    user: User;
    answers: Array<{
        questionId: string;
        answer: string | string[];
        isCorrect: boolean;
        points: number;
    }>;
    score: number;
    passed: boolean;
    totalPoints: number;
    earnedPoints: number;
    timeSpentSeconds: number;
    attemptNumber: number;
}
