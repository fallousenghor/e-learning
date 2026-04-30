import { Repository } from 'typeorm';
import { Quiz } from '../../database/entities/quiz.entity';
import { Question } from '../../database/entities/question.entity';
import { QuizAttempt } from '../../database/entities/quiz-attempt.entity';
import { CreateQuizDto } from './dto/quiz.dto';
interface QuizAnswer {
    questionId: string;
    answer: string | string[];
}
export declare class QuizService {
    private quizRepository;
    private questionRepository;
    private quizAttemptRepository;
    constructor(quizRepository: Repository<Quiz>, questionRepository: Repository<Question>, quizAttemptRepository: Repository<QuizAttempt>);
    create(dto: CreateQuizDto, lessonId: string): Promise<Quiz>;
    findOne(id: string): Promise<Quiz>;
    startQuiz(id: string): Promise<Quiz>;
    submitAnswers(quizId: string, answers: QuizAnswer[], userId: string, timeSpentSeconds?: number): Promise<{
        score: number;
        passed: boolean;
        results: any[];
        attemptId: string;
    }>;
    getUserResults(userId: string): Promise<QuizAttempt[]>;
    update(id: string, dto: Partial<CreateQuizDto>): Promise<Quiz>;
    remove(id: string): Promise<void>;
}
export {};
