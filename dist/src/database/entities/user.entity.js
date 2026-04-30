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
exports.User = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const domain_entity_1 = require("./domain.entity");
const enrollment_entity_1 = require("./enrollment.entity");
const course_entity_1 = require("./course.entity");
const submission_entity_1 = require("./submission.entity");
const progress_entity_1 = require("./progress.entity");
const certificate_entity_1 = require("./certificate.entity");
const payment_entity_1 = require("./payment.entity");
const forum_post_entity_1 = require("./forum-post.entity");
const forum_reply_entity_1 = require("./forum-reply.entity");
const chat_message_entity_1 = require("./chat-message.entity");
let User = class User extends base_entity_1.BaseEntityClass {
    email;
    passwordHash;
    firstName;
    lastName;
    phone;
    avatarUrl;
    role;
    status;
    lastLogin;
    refreshToken;
    resetToken;
    resetTokenExpires;
    academicLevel;
    professionalSector;
    learningMode;
    bio;
    address;
    city;
    country;
    emergencyContact;
    emailVerifiedAt;
    termsAcceptedAt;
    domains;
    enrollments;
    courses;
    submissions;
    gradedSubmissions;
    progress;
    certificates;
    payments;
    forumPosts;
    forumReplies;
    sentMessages;
    receivedMessages;
    get fullName() {
        return `${this.firstName} ${this.lastName}`.trim();
    }
};
exports.User = User;
__decorate([
    (0, typeorm_1.Column)({ unique: true }),
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], User.prototype, "email", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'password_hash', select: false }),
    __metadata("design:type", String)
], User.prototype, "passwordHash", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'first_name', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "firstName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_name', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "lastName", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsPhoneNumber)('SN'),
    __metadata("design:type", String)
], User.prototype, "phone", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'avatar_url', nullable: true }),
    __metadata("design:type", String)
], User.prototype, "avatarUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.UserRole,
        default: enums_1.UserRole.APPRENANT,
    }),
    __metadata("design:type", String)
], User.prototype, "role", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: enums_1.UserStatus,
        default: enums_1.UserStatus.INACTIVE,
    }),
    __metadata("design:type", String)
], User.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'last_login', nullable: true }),
    __metadata("design:type", Date)
], User.prototype, "lastLogin", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'refresh_token', nullable: true, select: false }),
    __metadata("design:type", String)
], User.prototype, "refreshToken", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reset_token', nullable: true, select: false }),
    __metadata("design:type", String)
], User.prototype, "resetToken", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reset_token_expires', nullable: true, select: false }),
    __metadata("design:type", Date)
], User.prototype, "resetTokenExpires", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'academic_level',
        type: 'enum',
        enum: enums_1.AcademicLevel,
        nullable: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.AcademicLevel),
    __metadata("design:type", String)
], User.prototype, "academicLevel", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'professional_sector',
        type: 'enum',
        enum: enums_1.ProfessionalSector,
        nullable: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.ProfessionalSector),
    __metadata("design:type", String)
], User.prototype, "professionalSector", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'learning_mode',
        type: 'enum',
        enum: enums_1.LearningMode,
        default: enums_1.LearningMode.ONLINE,
    }),
    (0, class_validator_1.IsEnum)(enums_1.LearningMode),
    __metadata("design:type", String)
], User.prototype, "learningMode", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], User.prototype, "bio", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], User.prototype, "address", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    __metadata("design:type", String)
], User.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], User.prototype, "country", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'emergency_contact', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], User.prototype, "emergencyContact", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'email_verified_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], User.prototype, "emailVerifiedAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'terms_accepted_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], User.prototype, "termsAcceptedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => domain_entity_1.Domain, (domain) => domain.formateurs),
    (0, typeorm_1.JoinTable)({
        name: 'user_domains',
        joinColumn: { name: 'user_id' },
        inverseJoinColumn: { name: 'domain_id' },
    }),
    __metadata("design:type", Array)
], User.prototype, "domains", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => enrollment_entity_1.Enrollment, (enrollment) => enrollment.user),
    __metadata("design:type", Array)
], User.prototype, "enrollments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => course_entity_1.Course, (course) => course.formateur),
    __metadata("design:type", Array)
], User.prototype, "courses", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => submission_entity_1.Submission, (submission) => submission.user),
    __metadata("design:type", Array)
], User.prototype, "submissions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => submission_entity_1.Submission, (submission) => submission.gradedBy),
    __metadata("design:type", Array)
], User.prototype, "gradedSubmissions", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => progress_entity_1.Progress, (progress) => progress.user),
    __metadata("design:type", Array)
], User.prototype, "progress", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => certificate_entity_1.Certificate, (certificate) => certificate.user),
    __metadata("design:type", Array)
], User.prototype, "certificates", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => payment_entity_1.Payment, (payment) => payment.user),
    __metadata("design:type", Array)
], User.prototype, "payments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => forum_post_entity_1.ForumPost, (post) => post.user),
    __metadata("design:type", Array)
], User.prototype, "forumPosts", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => forum_reply_entity_1.ForumReply, (reply) => reply.user),
    __metadata("design:type", Array)
], User.prototype, "forumReplies", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => chat_message_entity_1.ChatMessage, (message) => message.sender),
    __metadata("design:type", Array)
], User.prototype, "sentMessages", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => chat_message_entity_1.ChatMessage, (message) => message.recipient),
    __metadata("design:type", Array)
], User.prototype, "receivedMessages", void 0);
exports.User = User = __decorate([
    (0, typeorm_1.Entity)('users')
], User);
//# sourceMappingURL=user.entity.js.map