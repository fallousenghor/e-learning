import { Repository } from 'typeorm';
import { QuizAttempt } from '../../database/entities/quiz-attempt.entity';
import { Submission } from '../../database/entities/submission.entity';
import { Quiz } from '../../database/entities/quiz.entity';
import { Lesson } from '../../database/entities/lesson.entity';
import { Course } from '../../database/entities/course.entity';
import { Domain } from '../../database/entities/domain.entity';
import { EvaluationItemDto } from '../quizzes/dto/evaluation-item.dto';
import { UserRole } from '../../utils/enums';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
export declare class EvaluationsService {
    private quizAttemptRepository;
    private submissionRepository;
    private quizRepository;
    private lessonRepository;
    private courseRepository;
    private domainRepository;
    constructor(quizAttemptRepository: Repository<QuizAttempt>, submissionRepository: Repository<Submission>, quizRepository: Repository<Quiz>, lessonRepository: Repository<Lesson>, courseRepository: Repository<Course>, domainRepository: Repository<Domain>);
    getUserEvaluations(userId: string): Promise<EvaluationItemDto[]>;
    getAvailableEvaluations(): Promise<EvaluationItemDto[]>;
    createEvaluation(dto: CreateEvaluationDto): Promise<EvaluationItemDto>;
    getEvaluationById(id: string, userId?: string, role?: UserRole): Promise<EvaluationItemDto>;
    getEvaluationCorrection(id: string, userId: string): Promise<any>;
}
