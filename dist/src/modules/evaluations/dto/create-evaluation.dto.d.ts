export declare class CreateEvaluationDto {
    title: string;
    courseId: string;
    totalQuestions?: number;
    passingScore?: number;
    timeLimitMinutes?: number;
    type?: 'quiz' | 'exam';
}
