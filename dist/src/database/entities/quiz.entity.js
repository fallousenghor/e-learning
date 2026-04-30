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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Quiz = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const lesson_entity_1 = require("./lesson.entity");
const question_entity_1 = require("./question.entity");
let Quiz = class Quiz extends base_entity_1.BaseEntityClass {
    title;
    totalQuestions;
    passingScore;
    timeLimitMinutes;
    randomize;
    showFeedback;
    lesson;
    questions;
};
exports.Quiz = Quiz;
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Quiz.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_questions', default: 0 }),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], Quiz.prototype, "totalQuestions", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'passing_score', default: 60 }),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], Quiz.prototype, "passingScore", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'time_limit_minutes', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], Quiz.prototype, "timeLimitMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Quiz.prototype, "randomize", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'show_feedback', default: true }),
    __metadata("design:type", Boolean)
], Quiz.prototype, "showFeedback", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => lesson_entity_1.Lesson, (lesson) => lesson.quiz, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'lesson_id' }),
    __metadata("design:type", lesson_entity_1.Lesson)
], Quiz.prototype, "lesson", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => question_entity_1.Question, (question) => question.quiz, { cascade: true }),
    __metadata("design:type", Array)
], Quiz.prototype, "questions", void 0);
exports.Quiz = Quiz = __decorate([
    (0, typeorm_1.Entity)('quizzes')
], Quiz);
//# sourceMappingURL=quiz.entity.js.map