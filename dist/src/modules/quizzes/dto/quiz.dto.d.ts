export declare class CreateQuizDto {
    title: string;
    totalQuestions: number;
    passingScore?: number;
    timeLimitMinutes?: number;
    randomize?: boolean;
    showFeedback?: boolean;
}
