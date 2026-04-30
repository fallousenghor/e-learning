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
exports.QuizAttempt = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const quiz_entity_1 = require("./quiz.entity");
const user_entity_1 = require("./user.entity");
let QuizAttempt = class QuizAttempt extends base_entity_1.BaseEntityClass {
    quiz;
    user;
    answers;
    score;
    passed;
    totalPoints;
    earnedPoints;
    timeSpentSeconds;
    attemptNumber;
};
exports.QuizAttempt = QuizAttempt;
__decorate([
    (0, typeorm_1.ManyToOne)(() => quiz_entity_1.Quiz, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'quiz_id' }),
    __metadata("design:type", quiz_entity_1.Quiz)
], QuizAttempt.prototype, "quiz", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], QuizAttempt.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'answers', type: 'jsonb' }),
    __metadata("design:type", Array)
], QuizAttempt.prototype, "answers", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'score', type: 'int' }),
    __metadata("design:type", Number)
], QuizAttempt.prototype, "score", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'passed', default: false }),
    __metadata("design:type", Boolean)
], QuizAttempt.prototype, "passed", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'total_points', default: 0 }),
    __metadata("design:type", Number)
], QuizAttempt.prototype, "totalPoints", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'earned_points', default: 0 }),
    __metadata("design:type", Number)
], QuizAttempt.prototype, "earnedPoints", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'time_spent_seconds', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], QuizAttempt.prototype, "timeSpentSeconds", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'attempt_number', default: 1 }),
    __metadata("design:type", Number)
], QuizAttempt.prototype, "attemptNumber", void 0);
exports.QuizAttempt = QuizAttempt = __decorate([
    (0, typeorm_1.Entity)('quiz_attempts')
], QuizAttempt);
//# sourceMappingURL=quiz-attempt.entity.js.map