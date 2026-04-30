"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvaluationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const quiz_attempt_entity_1 = require("../../database/entities/quiz-attempt.entity");
const submission_entity_1 = require("../../database/entities/submission.entity");
const quiz_entity_1 = require("../../database/entities/quiz.entity");
const lesson_entity_1 = require("../../database/entities/lesson.entity");
const course_entity_1 = require("../../database/entities/course.entity");
const domain_entity_1 = require("../../database/entities/domain.entity");
const enums_1 = require("../../utils/enums");
let EvaluationsService = class EvaluationsService {
    quizAttemptRepository;
    submissionRepository;
    quizRepository;
    lessonRepository;
    courseRepository;
    domainRepository;
    constructor(quizAttemptRepository, submissionRepository, quizRepository, lessonRepository, courseRepository, domainRepository) {
        this.quizAttemptRepository = quizAttemptRepository;
        this.submissionRepository = submissionRepository;
        this.quizRepository = quizRepository;
        this.lessonRepository = lessonRepository;
        this.courseRepository = courseRepository;
        this.domainRepository = domainRepository;
    }
    async getUserEvaluations(userId) {
        const quizAttempts = await this.quizAttemptRepository.find({
            where: { user: { id: userId } },
            relations: ['quiz', 'quiz.lesson', 'quiz.lesson.course', 'quiz.lesson.course.domain'],
            order: { created_at: 'DESC' },
        });
        const submissions = await this.submissionRepository.find({
            where: { user: { id: userId } },
            relations: ['lesson', 'lesson.course', 'lesson.course.domain', 'gradedBy'],
            order: { submittedAt: 'DESC' },
        });
        const evaluations = [];
        for (const attempt of quizAttempts) {
            const quiz = attempt.quiz;
            const lesson = quiz?.lesson;
            const course = lesson?.course;
            const domain = course?.domain;
            if (!domain)
                continue;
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
        for (const submission of submissions) {
            const lesson = submission.lesson;
            const course = lesson?.course;
            const domain = course?.domain;
            if (!domain)
                continue;
            const status = submission.status === 'GRADED'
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
        return evaluations.sort((a, b) => {
            const dateA = a.date ? new Date(a.date).getTime() : 0;
            const dateB = b.date ? new Date(b.date).getTime() : 0;
            return dateB - dateA;
        });
    }
    async getAvailableEvaluations() {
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
    async createEvaluation(dto) {
        const course = await this.courseRepository.findOne({
            where: { id: dto.courseId },
            relations: ['domain'],
        });
        if (!course || !course.domain) {
            throw new common_1.NotFoundException('Course not found');
        }
        const lesson = this.lessonRepository.create({
            title: dto.title,
            course: { id: dto.courseId },
            contentType: enums_1.LessonContentType.QUIZ,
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
    async getEvaluationById(id, userId, role) {
        const quizAttempt = await this.quizAttemptRepository.findOne({
            where: { id },
            relations: ['quiz', 'quiz.lesson', 'quiz.lesson.course', 'quiz.lesson.course.domain', 'user'],
        });
        if (quizAttempt) {
            if (role === enums_1.UserRole.APPRENANT &&
                quizAttempt.user?.id &&
                quizAttempt.user.id !== userId) {
                throw new common_1.ForbiddenException('You are not allowed to access this evaluation');
            }
            const quiz = quizAttempt.quiz;
            const lesson = quiz?.lesson;
            const course = lesson?.course;
            const domain = course?.domain;
            if (!domain) {
                throw new common_1.NotFoundException('Evaluation not found');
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
        const submission = await this.submissionRepository.findOne({
            where: { id },
            relations: ['lesson', 'lesson.course', 'lesson.course.domain', 'gradedBy', 'user'],
        });
        if (submission) {
            if (role === enums_1.UserRole.APPRENANT &&
                submission.user?.id &&
                submission.user.id !== userId) {
                throw new common_1.ForbiddenException('You are not allowed to access this evaluation');
            }
            const lesson = submission.lesson;
            const course = lesson?.course;
            const domain = course?.domain;
            if (!domain) {
                throw new common_1.NotFoundException('Evaluation not found');
            }
            const status = submission.status === 'GRADED'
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
        throw new common_1.NotFoundException('Evaluation not found');
    }
    async getEvaluationCorrection(id, userId) {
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
        throw new common_1.NotFoundException('Evaluation correction not found');
    }
};
exports.EvaluationsService = EvaluationsService;
exports.EvaluationsService = EvaluationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(quiz_attempt_entity_1.QuizAttempt)),
    __param(1, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __param(2, (0, typeorm_1.InjectRepository)(quiz_entity_1.Quiz)),
    __param(3, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(4, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(5, (0, typeorm_1.InjectRepository)(domain_entity_1.Domain)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], EvaluationsService);
//# sourceMappingURL=evaluations.service.js.map