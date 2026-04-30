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
exports.QuizService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const quiz_entity_1 = require("../../database/entities/quiz.entity");
const question_entity_1 = require("../../database/entities/question.entity");
const quiz_attempt_entity_1 = require("../../database/entities/quiz-attempt.entity");
let QuizService = class QuizService {
    quizRepository;
    questionRepository;
    quizAttemptRepository;
    constructor(quizRepository, questionRepository, quizAttemptRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.quizAttemptRepository = quizAttemptRepository;
    }
    async create(dto, lessonId) {
        const quiz = this.quizRepository.create({
            ...dto,
            lesson: { id: lessonId },
        });
        return this.quizRepository.save(quiz);
    }
    async findOne(id) {
        const quiz = await this.quizRepository.findOne({
            where: { id },
            relations: ['questions', 'lesson'],
        });
        if (!quiz) {
            throw new common_1.NotFoundException('Quiz not found');
        }
        return quiz;
    }
    async startQuiz(id) {
        const quiz = await this.findOne(id);
        if (quiz.randomize) {
            quiz.questions = quiz.questions.sort(() => Math.random() - 0.5);
        }
        return quiz;
    }
    async submitAnswers(quizId, answers, userId, timeSpentSeconds) {
        const quiz = await this.findOne(quizId);
        const previousAttempts = await this.quizAttemptRepository.count({
            where: { quiz: { id: quizId }, user: { id: userId } },
        });
        let totalPoints = 0;
        let earnedPoints = 0;
        const results = [];
        const persistedAnswers = [];
        for (const answer of answers) {
            const question = quiz.questions.find((q) => q.id === answer.questionId);
            if (!question)
                continue;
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
        const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
        const passed = score >= quiz.passingScore;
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
    async getUserResults(userId) {
        return this.quizAttemptRepository.find({
            where: { user: { id: userId } },
            relations: ['quiz', 'quiz.lesson'],
            order: { created_at: 'DESC' },
        });
    }
    async update(id, dto) {
        const quiz = await this.findOne(id);
        Object.assign(quiz, dto);
        return this.quizRepository.save(quiz);
    }
    async remove(id) {
        await this.findOne(id);
        await this.quizRepository.softDelete(id);
    }
};
exports.QuizService = QuizService;
exports.QuizService = QuizService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(quiz_entity_1.Quiz)),
    __param(1, (0, typeorm_1.InjectRepository)(question_entity_1.Question)),
    __param(2, (0, typeorm_1.InjectRepository)(quiz_attempt_entity_1.QuizAttempt)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], QuizService);
//# sourceMappingURL=quiz.service.js.map