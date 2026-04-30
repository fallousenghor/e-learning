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
exports.Domain = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const user_entity_1 = require("./user.entity");
const course_entity_1 = require("./course.entity");
const enrollment_entity_1 = require("./enrollment.entity");
const certificate_entity_1 = require("./certificate.entity");
let Domain = class Domain extends base_entity_1.BaseEntityClass {
    name;
    slug;
    description;
    imageUrl;
    durationMonths;
    price;
    maxStudents;
    currentStudents;
    status;
    availableLearningModes;
    prerequisites;
    targetAudience;
    careerOutcomes;
    formateurLead;
    formateurs;
    courses;
    enrollments;
    certificates;
};
exports.Domain = Domain;
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Domain.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ unique: true }),
    __metadata("design:type", String)
], Domain.prototype, "slug", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Domain.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'image_url', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], Domain.prototype, "imageUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'duration_months', default: 6 }),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(24),
    __metadata("design:type", Number)
], Domain.prototype, "durationMonths", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 15, scale: 2, nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Domain.prototype, "price", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_students', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], Domain.prototype, "maxStudents", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'current_students', default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Domain.prototype, "currentStudents", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.DomainStatus,
        default: enums_1.DomainStatus.ACTIVE,
    }),
    __metadata("design:type", String)
], Domain.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'learning_mode', type: 'simple-array', default: 'ONLINE' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.LearningMode, { each: true }),
    __metadata("design:type", Array)
], Domain.prototype, "availableLearningModes", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'prerequisites', type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Domain.prototype, "prerequisites", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'target_audience', type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Domain.prototype, "targetAudience", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'career_outcomes', type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Domain.prototype, "careerOutcomes", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'formateur_lead_id' }),
    __metadata("design:type", user_entity_1.User)
], Domain.prototype, "formateurLead", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => user_entity_1.User, (user) => user.domains),
    __metadata("design:type", Array)
], Domain.prototype, "formateurs", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => course_entity_1.Course, (course) => course.domain),
    __metadata("design:type", Array)
], Domain.prototype, "courses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => enrollment_entity_1.Enrollment, (enrollment) => enrollment.domain),
    __metadata("design:type", Array)
], Domain.prototype, "enrollments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => certificate_entity_1.Certificate, (certificate) => certificate.domain),
    __metadata("design:type", Array)
], Domain.prototype, "certificates", void 0);
exports.Domain = Domain = __decorate([
    (0, typeorm_1.Entity)('domains')
], Domain);
//# sourceMappingURL=domain.entity.js.map