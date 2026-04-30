export declare class EvaluationItemDto {
    id: string;
    title: string;
    formation: string;
    type: string;
    date?: string | null;
    score?: number | null;
    max: number;
    status: string;
    lessonTitle?: string;
    domain?: {
        id: string;
        name: string;
        slug: string;
    };
    course?: {
        id: string;
        title: string;
    };
    feedback?: string;
    attemptNumber?: number;
    timeSpentSeconds?: number;
    details?: {
        totalQuestions: number;
        correctAnswers: number;
        answers: unknown[];
    };
    createdAt?: string;
    updatedAt?: string;
}
