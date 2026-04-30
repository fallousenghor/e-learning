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
exports.Enrollment = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const user_entity_1 = require("./user.entity");
const domain_entity_1 = require("./domain.entity");
const certificate_entity_1 = require("./certificate.entity");
let Enrollment = class Enrollment extends base_entity_1.BaseEntityClass {
    enrollmentType;
    learningMode;
    enrollmentDate;
    startDate;
    endDate;
    expectedEndDate;
    status;
    progress;
    paymentStatus;
    paymentId;
    promoCode;
    discountAmount;
    certificateIssued;
    graduationDate;
    internshipValidated;
    finalProjectDefended;
    notes;
    user;
    domain;
    certificates;
};
exports.Enrollment = Enrollment;
__decorate([
    (0, typeorm_1.Column)({
        name: 'enrollment_type',
        type: 'enum',
        enum: enums_1.EnrollmentType,
        default: enums_1.EnrollmentType.ONLINE_ONLY,
    }),
    (0, class_validator_1.IsEnum)(enums_1.EnrollmentType),
    __metadata("design:type", String)
], Enrollment.prototype, "enrollmentType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'learning_mode',
        type: 'enum',
        enum: enums_1.LearningMode,
        default: enums_1.LearningMode.ONLINE,
    }),
    (0, class_validator_1.IsEnum)(enums_1.LearningMode),
    __metadata("design:type", String)
], Enrollment.prototype, "learningMode", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'enrollment_date',
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
    }),
    __metadata("design:type", Date)
], Enrollment.prototype, "enrollmentDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_date', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], Enrollment.prototype, "startDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_date', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], Enrollment.prototype, "endDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expected_end_date', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], Enrollment.prototype, "expectedEndDate", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.EnrollmentStatus,
        default: enums_1.EnrollmentStatus.PENDING_PAYMENT,
    }),
    __metadata("design:type", String)
], Enrollment.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], Enrollment.prototype, "progress", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'payment_status',
        type: 'enum',
        enum: enums_1.PaymentStatus,
        default: enums_1.PaymentStatus.PENDING,
    }),
    __metadata("design:type", String)
], Enrollment.prototype, "paymentStatus", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'payment_id', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Enrollment.prototype, "paymentId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'promo_code', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Enrollment.prototype, "promoCode", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'discount_amount',
        type: 'decimal',
        precision: 15,
        scale: 2,
        nullable: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], Enrollment.prototype, "discountAmount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'certificate_issued', default: false }),
    __metadata("design:type", Boolean)
], Enrollment.prototype, "certificateIssued", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'graduation_date', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], Enrollment.prototype, "graduationDate", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'internship_validated', default: false }),
    __metadata("design:type", Boolean)
], Enrollment.prototype, "internshipValidated", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'final_project_defended', default: false }),
    __metadata("design:type", Boolean)
], Enrollment.prototype, "finalProjectDefended", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Enrollment.prototype, "notes", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.enrollments, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], Enrollment.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => domain_entity_1.Domain, (domain) => domain.enrollments, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'domain_id' }),
    __metadata("design:type", domain_entity_1.Domain)
], Enrollment.prototype, "domain", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => certificate_entity_1.Certificate, (certificate) => certificate.enrollment),
    __metadata("design:type", Array)
], Enrollment.prototype, "certificates", void 0);
exports.Enrollment = Enrollment = __decorate([
    (0, typeorm_1.Entity)('enrollments')
], Enrollment);
//# sourceMappingURL=enrollment.entity.js.map