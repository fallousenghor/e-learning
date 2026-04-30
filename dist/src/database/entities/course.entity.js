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
exports.Course = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const domain_entity_1 = require("./domain.entity");
const user_entity_1 = require("./user.entity");
const lesson_entity_1 = require("./lesson.entity");
const forum_post_entity_1 = require("./forum-post.entity");
let Course = class Course extends base_entity_1.BaseEntityClass {
    title;
    description;
    orderIndex;
    durationHours;
    status;
    domain;
    formateur;
    lessons;
    forumPosts;
};
exports.Course = Course;
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Course.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Course.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'order_index', default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Course.prototype, "orderIndex", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'duration_hours',
        type: 'decimal',
        precision: 5,
        scale: 2,
        nullable: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Course.prototype, "durationHours", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.CourseStatus,
        default: enums_1.CourseStatus.DRAFT,
    }),
    __metadata("design:type", String)
], Course.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => domain_entity_1.Domain, (domain) => domain.courses, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'domain_id' }),
    __metadata("design:type", domain_entity_1.Domain)
], Course.prototype, "domain", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'formateur_id' }),
    __metadata("design:type", user_entity_1.User)
], Course.prototype, "formateur", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => lesson_entity_1.Lesson, (lesson) => lesson.course),
    __metadata("design:type", Array)
], Course.prototype, "lessons", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => forum_post_entity_1.ForumPost, (post) => post.course),
    __metadata("design:type", Array)
], Course.prototype, "forumPosts", void 0);
exports.Course = Course = __decorate([
    (0, typeorm_1.Entity)('courses')
], Course);
//# sourceMappingURL=course.entity.js.map