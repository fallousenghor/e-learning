import { QuestionService } from './question.service';
import { CreateQuestionDto, UpdateQuestionDto } from './dto/question.dto';
export declare class QuestionController {
    private readonly questionService;
    constructor(questionService: QuestionService);
    create(dto: CreateQuestionDto): Promise<import("../../database/entities").Question>;
    createMany(body: {
        questions: CreateQuestionDto[];
    }): Promise<import("../../database/entities").Question[]>;
    findAll(quizId?: string): Promise<import("../../database/entities").Question[]>;
    findOne(id: string): Promise<import("../../database/entities").Question>;
    update(id: string, dto: UpdateQuestionDto): Promise<import("../../database/entities").Question>;
    remove(id: string): Promise<void>;
}
