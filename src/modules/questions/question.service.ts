import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from '../../database/entities/question.entity';
import { CreateQuestionDto, UpdateQuestionDto } from './dto/question.dto';

@Injectable()
export class QuestionService {
  constructor(
    @InjectRepository(Question)
    private questionRepository: Repository<Question>,
  ) {}

  async create(dto: CreateQuestionDto): Promise<Question> {
    const question = this.questionRepository.create({
      questionText: dto.questionText,
      questionType: dto.questionType,
      options: dto.options,
      correctAnswer: dto.correctAnswer,
      points: dto.points || 1,
      orderIndex: dto.orderIndex || 0,
      quiz: { id: dto.quizId },
    });

    return this.questionRepository.save(question);
  }

  async findAll(quizId?: string): Promise<Question[]> {
    const where = quizId ? { quiz: { id: quizId } } : {};
    return this.questionRepository.find({
      where,
      relations: ['quiz'],
      order: { orderIndex: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Question> {
    const question = await this.questionRepository.findOne({
      where: { id },
      relations: ['quiz'],
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    return question;
  }

  async update(id: string, dto: UpdateQuestionDto): Promise<Question> {
    const question = await this.findOne(id);

    Object.assign(question, dto);
    return this.questionRepository.save(question);
  }

  async remove(id: string): Promise<void> {
    const question = await this.findOne(id);
    await this.questionRepository.remove(question);
  }

  async createMany(dtos: CreateQuestionDto[]): Promise<Question[]> {
    const questions = dtos.map((dto) =>
      this.questionRepository.create({
        questionText: dto.questionText,
        questionType: dto.questionType,
        options: dto.options,
        correctAnswer: dto.correctAnswer,
        points: dto.points || 1,
        orderIndex: dto.orderIndex || 0,
        quiz: { id: dto.quizId },
      }),
    );

    return this.questionRepository.save(questions);
  }
}
