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
exports.EvaluationItemDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class EvaluationItemDto {
    id;
    title;
    formation;
    type;
    date;
    score;
    max;
    status;
    lessonTitle;
    domain;
    course;
    feedback;
    attemptNumber;
    timeSpentSeconds;
    details;
    createdAt;
    updatedAt;
}
exports.EvaluationItemDto = EvaluationItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "formation", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['quiz', 'exam', 'assignment'] }),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, nullable: true }),
    __metadata("design:type", Object)
], EvaluationItemDto.prototype, "date", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, nullable: true }),
    __metadata("design:type", Object)
], EvaluationItemDto.prototype, "score", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", Number)
], EvaluationItemDto.prototype, "max", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: ['passed', 'failed', 'pending', 'graded', 'submitted', 'late'] }),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "lessonTitle", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Object)
], EvaluationItemDto.prototype, "domain", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Object)
], EvaluationItemDto.prototype, "course", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "feedback", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Number)
], EvaluationItemDto.prototype, "attemptNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Number)
], EvaluationItemDto.prototype, "timeSpentSeconds", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Object)
], EvaluationItemDto.prototype, "details", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], EvaluationItemDto.prototype, "updatedAt", void 0);
//# sourceMappingURL=evaluation-item.dto.js.map