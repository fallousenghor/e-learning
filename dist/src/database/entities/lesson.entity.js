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
exports.Lesson = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const course_entity_1 = require("./course.entity");
const quiz_entity_1 = require("./quiz.entity");
const submission_entity_1 = require("./submission.entity");
const progress_entity_1 = require("./progress.entity");
let Lesson = class Lesson extends base_entity_1.BaseEntityClass {
    title;
    contentType;
    content;
    videoUrl;
    liveSessionUrl;
    presentielLocation;
    durationMinutes;
    orderIndex;
    status;
    publishedAt;
    scheduledAt;
    deadline;
    isLocked;
    unlockAfterLessonId;
    viewCount;
    attachmentUrls;
    course;
    quiz;
    submissions;
    progress;
};
exports.Lesson = Lesson;
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Lesson.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'content_type', type: 'enum', enum: enums_1.LessonContentType }),
    __metadata("design:type", String)
], Lesson.prototype, "contentType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Lesson.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'video_url', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Lesson.prototype, "videoUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'live_session_url', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Lesson.prototype, "liveSessionUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'presentiel_location', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Lesson.prototype, "presentielLocation", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'duration_minutes', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], Lesson.prototype, "durationMinutes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_index', default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Lesson.prototype, "orderIndex", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.LessonStatus,
        default: enums_1.LessonStatus.DRAFT,
    }),
    __metadata("design:type", String)
], Lesson.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'published_at', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], Lesson.prototype, "publishedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'scheduled_at', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], Lesson.prototype, "scheduledAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'deadline', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], Lesson.prototype, "deadline", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_locked', default: false }),
    __metadata("design:type", Boolean)
], Lesson.prototype, "isLocked", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'unlock_after_lesson_id', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Lesson.prototype, "unlockAfterLessonId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'view_count', default: 0 }),
    __metadata("design:type", Number)
], Lesson.prototype, "viewCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'attachment_urls', type: 'simple-array', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Array)
], Lesson.prototype, "attachmentUrls", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course, (course) => course.lessons, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], Lesson.prototype, "course", void 0);
__decorate([
    (0, typeorm_1.OneToOne)(() => quiz_entity_1.Quiz, (quiz) => quiz.lesson, { cascade: true }),
    __metadata("design:type", quiz_entity_1.Quiz)
], Lesson.prototype, "quiz", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => submission_entity_1.Submission, (submission) => submission.lesson),
    __metadata("design:type", Array)
], Lesson.prototype, "submissions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => progress_entity_1.Progress, (progress) => progress.lesson),
    __metadata("design:type", Array)
], Lesson.prototype, "progress", void 0);
exports.Lesson = Lesson = __decorate([
    (0, typeorm_1.Entity)('lessons')
], Lesson);
//# sourceMappingURL=lesson.entity.js.map