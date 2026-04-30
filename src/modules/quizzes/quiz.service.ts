import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Quiz } from '../../database/entities/quiz.entity';
import { Question } from '../../database/entities/question.entity';
import { QuizAttempt } from '../../database/entities/quiz-attempt.entity';
import { CreateQuizDto } from './dto/quiz.dto';

interface QuizAnswer {
  questionId: string;
  answer: string | string[];
}

@Injectable()
export class QuizService {
  constructor(
    @InjectRepository(Quiz)
    private quizRepository: Repository<Quiz>,
    @InjectRepository(Question)
    private questionRepository: Repository<Question>,
    @InjectRepository(QuizAttempt)
    private quizAttemptRepository: Repository<QuizAttempt>,
  ) {}

  async create(dto: CreateQuizDto, lessonId: string): Promise<Quiz> {
    const quiz = this.quizRepository.create({
      ...dto,
      lesson: { id: lessonId },
    });
    return this.quizRepository.save(quiz);
  }

  async findOne(id: string): Promise<Quiz> {
    const quiz = await this.quizRepository.findOne({
      where: { id },
      relations: ['questions', 'lesson'],
    });

    if (!quiz) {
      throw new NotFoundException('Quiz not found');
    }

    return quiz;
  }

  async startQuiz(id: string): Promise<Quiz> {
    const quiz = await this.findOne(id);
    // Optionally shuffle questions
    if (quiz.randomize) {
      quiz.questions = quiz.questions.sort(() => Math.random() - 0.5);
    }
    return quiz;
  }

  async submitAnswers(
    quizId: string,
    answers: QuizAnswer[],
    userId: string,
    timeSpentSeconds?: number,
  ): Promise<{
    score: number;
    passed: boolean;
    results: any[];
    attemptId: string;
  }> {
    const quiz = await this.findOne(quizId);

    // Count previous attempts
    const previousAttempts = await this.quizAttemptRepository.count({
      where: { quiz: { id: quizId }, user: { id: userId } },
    });

    let totalPoints = 0;
    let earnedPoints = 0;
    const results: {
      questionId: string;
      isCorrect: boolean;
      points: number;
    }[] = [];
    const persistedAnswers: Array<{
      questionId: string;
      answer: string | string[];
      isCorrect: boolean;
      points: number;
    }> = [];

    for (const answer of answers) {
      const question = quiz.questions.find((q) => q.id === answer.questionId);
      if (!question) continue;

      totalPoints += question.points;

      let isCorrect = false;
      if (question.correctAnswer) {
        isCorrect =
          question.correctAnswer ===
          (Array.isArray(answer.answer) ? answer.answer[0] : answer.answer);
      }

      if (isCorrect) {
        earnedPoints += question.points;
      }

      results.push({
        questionId: question.id,
        isCorrect,
        points: isCorrect ? question.points : 0,
      });

      persistedAnswers.push({
        questionId: question.id,
        answer: answer.answer,
        isCorrect,
        points: isCorrect ? question.points : 0,
      });
    }

    const score =
      totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const passed = score >= quiz.passingScore;

    // Persist attempt
    const attempt = this.quizAttemptRepository.create({
      quiz: { id: quizId },
      user: { id: userId },
      answers: persistedAnswers,
      score,
      passed,
      totalPoints,
      earnedPoints,
      timeSpentSeconds,
      attemptNumber: previousAttempts + 1,
    });

    await this.quizAttemptRepository.save(attempt);

    return { score, passed, results, attemptId: attempt.id };
  }

  async getUserResults(userId: string): Promise<QuizAttempt[]> {
    return this.quizAttemptRepository.find({
      where: { user: { id: userId } },
      relations: ['quiz', 'quiz.lesson'],
      order: { created_at: 'DESC' },
    });
  }

  async update(id: string, dto: Partial<CreateQuizDto>): Promise<Quiz> {
    const quiz = await this.findOne(id);
    Object.assign(quiz, dto);
    return this.quizRepository.save(quiz);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.quizRepository.softDelete(id);
  }
}
