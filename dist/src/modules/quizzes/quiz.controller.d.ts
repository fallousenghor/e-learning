import { QuizService } from './quiz.service';
import { CreateQuizDto } from './dto/quiz.dto';
export declare class QuizController {
    private readonly quizService;
    constructor(quizService: QuizService);
    findOne(id: string): Promise<import("../../database/entities").Quiz>;
    startQuiz(id: string): Promise<import("../../database/entities").Quiz>;
    submitAnswers(id: string, body: {
        answers: any[];
        timeSpentSeconds?: number;
    }, userId: string): Promise<{
        score: number;
        passed: boolean;
        results: any[];
        attemptId: string;
    }>;
    getUserResults(userId: string): Promise<import("../../database/entities/quiz-attempt.entity").QuizAttempt[]>;
    create(body: {
        dto: CreateQuizDto;
        lessonId: string;
    }): Promise<import("../../database/entities").Quiz>;
    update(id: string, dto: Partial<CreateQuizDto>): Promise<import("../../database/entities").Quiz>;
    remove(id: string): Promise<void>;
}
