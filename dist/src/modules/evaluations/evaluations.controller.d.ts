import { EvaluationsService } from './evaluations.service';
import { UserRole } from '../../utils/enums';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
export declare class EvaluationsController {
    private readonly evaluationsService;
    constructor(evaluationsService: EvaluationsService);
    getUserEvaluations(userId: string, role: UserRole): Promise<import("../quizzes/dto/evaluation-item.dto").EvaluationItemDto[]>;
    createEvaluation(dto: CreateEvaluationDto): Promise<import("../quizzes/dto/evaluation-item.dto").EvaluationItemDto>;
    getEvaluationById(id: string, userId: string, role: UserRole): Promise<import("../quizzes/dto/evaluation-item.dto").EvaluationItemDto>;
    getEvaluationCorrection(id: string, userId: string): Promise<any>;
}
