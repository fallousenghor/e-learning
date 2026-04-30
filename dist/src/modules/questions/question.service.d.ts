import { Repository } from 'typeorm';
import { Question } from '../../database/entities/question.entity';
import { CreateQuestionDto, UpdateQuestionDto } from './dto/question.dto';
export declare class QuestionService {
    private questionRepository;
    constructor(questionRepository: Repository<Question>);
    create(dto: CreateQuestionDto): Promise<Question>;
    findAll(quizId?: string): Promise<Question[]>;
    findOne(id: string): Promise<Question>;
    update(id: string, dto: UpdateQuestionDto): Promise<Question>;
    remove(id: string): Promise<void>;
    createMany(dtos: CreateQuestionDto[]): Promise<Question[]>;
}
