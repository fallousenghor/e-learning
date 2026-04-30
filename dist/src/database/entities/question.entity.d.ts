import { BaseEntityClass } from './base.entity';
import { QuestionType } from '../../utils/enums';
import { Quiz } from './quiz.entity';
export declare class Question extends BaseEntityClass {
    questionText: string;
    questionType: QuestionType;
    options: {
        label: string;
        value: string;
        isCorrect: boolean;
    }[];
    correctAnswer: string;
    points: number;
    orderIndex: number;
    quiz: Quiz;
}
