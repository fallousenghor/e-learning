import { QuestionType } from '../../../utils/enums';
export declare class QuestionOptionDto {
    label: string;
    value: string;
    isCorrect: boolean;
}
export declare class CreateQuestionDto {
    questionText: string;
    questionType: QuestionType;
    options?: {
        label: string;
        value: string;
        isCorrect: boolean;
    }[];
    correctAnswer?: string;
    points?: number;
    orderIndex?: number;
    quizId: string;
}
export declare class UpdateQuestionDto {
    questionText?: string;
    questionType?: QuestionType;
    options?: {
        label: string;
        value: string;
        isCorrect: boolean;
    }[];
    correctAnswer?: string;
    points?: number;
    orderIndex?: number;
}
