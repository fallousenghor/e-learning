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
exports.Certificate = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const user_entity_1 = require("./user.entity");
const domain_entity_1 = require("./domain.entity");
const enrollment_entity_1 = require("./enrollment.entity");
let Certificate = class Certificate extends base_entity_1.BaseEntityClass {
    certificateNumber;
    type;
    certificateUrl;
    verificationToken;
    qrCodeUrl;
    issuedAt;
    expiresAt;
    status;
    finalScore;
    internshipValidated;
    projectDefended;
    user;
    domain;
    enrollment;
};
exports.Certificate = Certificate;
__decorate([
    (0, typeorm_1.Column)({ name: 'certificate_number', unique: true }),
    __metadata("design:type", String)
], Certificate.prototype, "certificateNumber", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'certificate_type',
        type: 'enum',
        enum: enums_1.CertificateType,
        default: enums_1.CertificateType.SUCCESS,
    }),
    (0, class_validator_1.IsEnum)(enums_1.CertificateType),
    __metadata("design:type", String)
], Certificate.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'certificate_url', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Certificate.prototype, "certificateUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'verification_token', unique: true }),
    __metadata("design:type", String)
], Certificate.prototype, "verificationToken", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'qr_code_url', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Certificate.prototype, "qrCodeUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'issued_at',
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP',
    }),
    __metadata("design:type", Date)
], Certificate.prototype, "issuedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expires_at', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], Certificate.prototype, "expiresAt", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.CertificateStatus,
        default: enums_1.CertificateStatus.ISSUED,
    }),
    __metadata("design:type", String)
], Certificate.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'final_score', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], Certificate.prototype, "finalScore", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'internship_validated', default: false }),
    __metadata("design:type", Boolean)
], Certificate.prototype, "internshipValidated", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'project_defended', default: false }),
    __metadata("design:type", Boolean)
], Certificate.prototype, "projectDefended", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.certificates, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], Certificate.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => domain_entity_1.Domain, (domain) => domain.certificates, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'domain_id' }),
    __metadata("design:type", domain_entity_1.Domain)
], Certificate.prototype, "domain", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => enrollment_entity_1.Enrollment, (enrollment) => enrollment.certificates, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'enrollment_id' }),
    __metadata("design:type", enrollment_entity_1.Enrollment)
], Certificate.prototype, "enrollment", void 0);
exports.Certificate = Certificate = __decorate([
    (0, typeorm_1.Entity)('certificates'),
    (0, typeorm_1.Unique)(['certificateNumber']),
    (0, typeorm_1.Unique)(['verificationToken'])
], Certificate);
//# sourceMappingURL=certificate.entity.js.map