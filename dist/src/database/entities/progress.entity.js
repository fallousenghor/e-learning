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
exports.Progress = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const user_entity_1 = require("./user.entity");
const lesson_entity_1 = require("./lesson.entity");
let Progress = class Progress extends base_entity_1.BaseEntityClass {
    completed;
    completedAt;
    views;
    watchTimeMinutes;
    lastPositionSeconds;
    user;
    lesson;
};
exports.Progress = Progress;
__decorate([
    (0, typeorm_1.Column)({ default: false }),
    __metadata("design:type", Boolean)
], Progress.prototype, "completed", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'completed_at', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], Progress.prototype, "completedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Progress.prototype, "views", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'watch_time_minutes', default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Progress.prototype, "watchTimeMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_position_seconds', default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Progress.prototype, "lastPositionSeconds", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.progress, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], Progress.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => lesson_entity_1.Lesson, (lesson) => lesson.progress, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'lesson_id' }),
    __metadata("design:type", lesson_entity_1.Lesson)
], Progress.prototype, "lesson", void 0);
exports.Progress = Progress = __decorate([
    (0, typeorm_1.Entity)('progress'),
    (0, typeorm_1.Unique)(['user', 'lesson'])
], Progress);
//# sourceMappingURL=progress.entity.js.map