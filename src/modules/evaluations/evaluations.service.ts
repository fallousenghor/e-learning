import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuizAttempt } from '../../database/entities/quiz-attempt.entity';
import { Submission } from '../../database/entities/submission.entity';
import { Quiz } from '../../database/entities/quiz.entity';
import { Lesson } from '../../database/entities/lesson.entity';
import { Course } from '../../database/entities/course.entity';
import { Domain } from '../../database/entities/domain.entity';
import { EvaluationItemDto } from '../quizzes/dto/evaluation-item.dto';
import { LessonContentType, UserRole } from '../../utils/enums';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';

@Injectable()
export class EvaluationsService {
  constructor(
    @InjectRepository(QuizAttempt)
    private quizAttemptRepository: Repository<QuizAttempt>,
    @InjectRepository(Submission)
    private submissionRepository: Repository<Submission>,
    @InjectRepository(Quiz)
    private quizRepository: Repository<Quiz>,
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
  ) {}

  async getUserEvaluations(userId: string): Promise<EvaluationItemDto[]> {
    // Fetch quiz attempts
    const quizAttempts = await this.quizAttemptRepository.find({
      where: { user: { id: userId } },
      relations: ['quiz', 'quiz.lesson', 'quiz.lesson.course', 'quiz.lesson.course.domain'],
      order: { created_at: 'DESC' },
    });

    // Fetch submissions
    const submissions = await this.submissionRepository.find({
      where: { user: { id: userId } },
      relations: ['lesson', 'lesson.course', 'lesson.course.domain', 'gradedBy'],
      order: { submittedAt: 'DESC' },
    });

    const evaluations: EvaluationItemDto[] = [];

    // Map quiz attempts to evaluations
    for (const attempt of quizAttempts) {
      const quiz = attempt.quiz;
      const lesson = quiz?.lesson;
      const course = lesson?.course;
      const domain = course?.domain;

      if (!domain) continue;

      const details = attempt.answers ? {
        totalQuestions: quiz.totalQuestions,
        correctAnswers: attempt.answers.filter((a) => a.isCorrect).length,
        answers: attempt.answers,
      } : undefined;

      evaluations.push({
        id: attempt.id,
        title: quiz?.title || 'Quiz',
        formation: domain.name,
        domain: {
          id: domain.id,
          name: domain.name,
          slug: domain.slug,
        },
        course: course
          ? {
              id: course.id,
              title: course.title,
            }
          : undefined,
        lessonTitle: lesson?.title,
        type: 'quiz',
        date: attempt.created_at.toISOString().split('T')[0],
        score: attempt.score,
        max: 100,
        status: attempt.passed ? 'passed' : 'failed',
        attemptNumber: attempt.attemptNumber,
        feedback: undefined,
        timeSpentSeconds: attempt.timeSpentSeconds,
        details,
        createdAt: attempt.created_at.toISOString(),
        updatedAt: attempt.updated_at.toISOString(),
      });
    }

    // Map submissions to evaluations
    for (const submission of submissions) {
      const lesson = submission.lesson;
      const course = lesson?.course;
      const domain = course?.domain;

      if (!domain) continue;

      const status =
        submission.status === 'GRADED'
          ? (submission.score ?? 0) >= 60
            ? 'passed'
            : 'failed'
          : submission.status === 'REJECTED'
            ? 'failed'
            : 'pending';

      evaluations.push({
        id: submission.id,
        title: `Assignment: ${lesson?.title || 'Unknown'}`,
        formation: domain.name,
        domain: {
          id: domain.id,
          name: domain.name,
          slug: domain.slug,
        },
        course: course
          ? {
              id: course.id,
              title: course.title,
            }
          : undefined,
        lessonTitle: lesson?.title,
        type: 'exam',
        date: submission.submittedAt?.toISOString().split('T')[0] ?? null,
        score: submission.score,
        max: 100,
        status,
        feedback: submission.feedback,
        createdAt: submission.created_at.toISOString(),
        updatedAt: submission.updated_at.toISOString(),
      });
    }

    // Sort by date (newest first), handling null dates
    return evaluations.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;
      return dateB - dateA;
    });
  }

  async getAvailableEvaluations(): Promise<EvaluationItemDto[]> {
    const quizzes = await this.quizRepository.find({
      relations: ['lesson', 'lesson.course', 'lesson.course.domain'],
      order: { created_at: 'DESC' },
    });

    return quizzes
      .filter((quiz) => quiz.lesson?.course?.domain)
      .map((quiz) => ({
        id: quiz.id,
        title: quiz.title,
        formation: quiz.lesson.course.domain.name,
        domain: {
          id: quiz.lesson.course.domain.id,
          name: quiz.lesson.course.domain.name,
          slug: quiz.lesson.course.domain.slug,
        },
        course: {
          id: quiz.lesson.course.id,
          title: quiz.lesson.course.title,
        },
        lessonTitle: quiz.lesson.title,
        type: 'quiz',
        date: quiz.created_at.toISOString().split('T')[0],
        score: null,
        max: 100,
        status: 'pending',
        createdAt: quiz.created_at.toISOString(),
        updatedAt: quiz.updated_at.toISOString(),
      }));
  }

  async createEvaluation(dto: CreateEvaluationDto): Promise<EvaluationItemDto> {
    const course = await this.courseRepository.findOne({
      where: { id: dto.courseId },
      relations: ['domain'],
    });

    if (!course || !course.domain) {
      throw new NotFoundException('Course not found');
    }

    const lesson = this.lessonRepository.create({
      title: dto.title,
      course: { id: dto.courseId },
      contentType: LessonContentType.QUIZ,
      durationMinutes: dto.timeLimitMinutes,
      orderIndex: 999,
      isLocked: false,
    });

    const savedLesson = await this.lessonRepository.save(lesson);

    const quiz = this.quizRepository.create({
      title: dto.title,
      lesson: { id: savedLesson.id },
      totalQuestions: dto.totalQuestions ?? 10,
      passingScore: dto.passingScore ?? 60,
      timeLimitMinutes: dto.timeLimitMinutes,
      randomize: false,
      showFeedback: true,
    });

    const savedQuiz = await this.quizRepository.save(quiz);

    return {
      id: savedQuiz.id,
      title: savedQuiz.title,
      formation: course.domain.name,
      domain: {
        id: course.domain.id,
        name: course.domain.name,
        slug: course.domain.slug,
      },
      course: {
        id: course.id,
        title: course.title,
      },
      lessonTitle: savedLesson.title,
      type: dto.type ?? 'quiz',
      date: savedQuiz.created_at.toISOString().split('T')[0],
      score: null,
      max: 100,
      status: 'pending',
      createdAt: savedQuiz.created_at.toISOString(),
      updatedAt: savedQuiz.updated_at.toISOString(),
    };
  }

  async getEvaluationById(
    id: string,
    userId?: string,
    role?: UserRole,
  ): Promise<EvaluationItemDto> {
    // Try to find as quiz attempt first
    const quizAttempt = await this.quizAttemptRepository.findOne({
      where: { id },
      relations: ['quiz', 'quiz.lesson', 'quiz.lesson.course', 'quiz.lesson.course.domain', 'user'],
    });

    if (quizAttempt) {
      if (
        role === UserRole.APPRENANT &&
        quizAttempt.user?.id &&
        quizAttempt.user.id !== userId
      ) {
        throw new ForbiddenException(
          'You are not allowed to access this evaluation',
        );
      }

      const quiz = quizAttempt.quiz;
      const lesson = quiz?.lesson;
      const course = lesson?.course;
      const domain = course?.domain;

      if (!domain) {
        throw new NotFoundException('Evaluation not found');
      }

      const details = quizAttempt.answers ? {
        totalQuestions: quiz.totalQuestions,
        correctAnswers: quizAttempt.answers.filter((a) => a.isCorrect).length,
        answers: quizAttempt.answers,
      } : undefined;

      return {
        id: quizAttempt.id,
        title: quiz?.title || 'Quiz',
        formation: domain.name,
        domain: {
          id: domain.id,
          name: domain.name,
          slug: domain.slug,
        },
        course: course
          ? {
              id: course.id,
              title: course.title,
            }
          : undefined,
        lessonTitle: lesson?.title,
        type: 'quiz',
        date: quizAttempt.created_at.toISOString().split('T')[0],
        score: quizAttempt.score,
        max: 100,
        status: quizAttempt.passed ? 'passed' : 'failed',
        attemptNumber: quizAttempt.attemptNumber,
        feedback: undefined,
        timeSpentSeconds: quizAttempt.timeSpentSeconds,
        details,
        createdAt: quizAttempt.created_at.toISOString(),
        updatedAt: quizAttempt.updated_at.toISOString(),
      };
    }

    // Try to find as submission
    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: ['lesson', 'lesson.course', 'lesson.course.domain', 'gradedBy', 'user'],
    });

    if (submission) {
      if (
        role === UserRole.APPRENANT &&
        submission.user?.id &&
        submission.user.id !== userId
      ) {
        throw new ForbiddenException(
          'You are not allowed to access this evaluation',
        );
      }

      const lesson = submission.lesson;
      const course = lesson?.course;
      const domain = course?.domain;

      if (!domain) {
        throw new NotFoundException('Evaluation not found');
      }

      const status =
        submission.status === 'GRADED'
          ? (submission.score ?? 0) >= 60
            ? 'passed'
            : 'failed'
          : submission.status === 'REJECTED'
            ? 'failed'
            : 'pending';

      return {
        id: submission.id,
        title: `Assignment: ${lesson?.title || 'Unknown'}`,
        formation: domain.name,
        domain: {
          id: domain.id,
          name: domain.name,
          slug: domain.slug,
        },
        course: course
          ? {
              id: course.id,
              title: course.title,
            }
          : undefined,
        lessonTitle: lesson?.title,
        type: 'exam',
        date: submission.submittedAt?.toISOString().split('T')[0] ?? null,
        score: submission.score,
        max: 100,
        status,
        feedback: submission.feedback,
        createdAt: submission.created_at.toISOString(),
        updatedAt: submission.updated_at.toISOString(),
      };
    }

    throw new NotFoundException('Evaluation not found');
  }

  async getEvaluationCorrection(id: string, userId: string): Promise<any> {
    // Try to find as quiz attempt
    const quizAttempt = await this.quizAttemptRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['quiz', 'quiz.questions', 'quiz.lesson', 'quiz.lesson.course', 'quiz.lesson.course.domain'],
    });

    if (quizAttempt) {
      const quiz = quizAttempt.quiz;
      const questions = quiz?.questions || [];

      const correction = {
        id: quizAttempt.id,
        title: quiz?.title || 'Quiz',
        score: quizAttempt.score,
        max: 100,
        passed: quizAttempt.passed,
        answers: quizAttempt.answers?.map((answer, index) => {
          const question = questions[index];
          return {
            question: question?.questionText || 'Unknown question',
            userAnswer: answer.answer,
            correctAnswer: question?.correctAnswer,
            isCorrect: answer.isCorrect,
            points: answer.points,
          };
        }) || [],
        timeSpentSeconds: quizAttempt.timeSpentSeconds,
        createdAt: quizAttempt.created_at.toISOString(),
      };

      return correction;
    }

    // Try to find as submission
    const submission = await this.submissionRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['lesson', 'lesson.course', 'lesson.course.domain', 'gradedBy'],
    });

    if (submission) {
      return {
        id: submission.id,
        title: `Assignment: ${submission.lesson?.title || 'Unknown'}`,
        score: submission.score,
        max: 100,
        status: submission.status,
        feedback: submission.feedback,
        gradedBy: submission.gradedBy?.fullName,
        gradedAt: submission.gradedAt?.toISOString(),
        submittedAt: submission.submittedAt?.toISOString(),
        fileUrl: submission.fileUrl,
      };
    }

    throw new NotFoundException('Evaluation correction not found');
  }
}
