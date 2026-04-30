export declare class QuizAnswerDto {
    questionId: string;
    answer: string;
}
export declare class SubmitQuizDto {
    answers: QuizAnswerDto[];
    timeSpentSeconds?: number;
}
export declare class CreateQuestionDto {
    questionText: string;
    questionType: string;
    points?: number;
    orderIndex?: number;
    quizId: string;
}
