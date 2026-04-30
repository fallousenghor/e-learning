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
exports.Session = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const user_entity_1 = require("./user.entity");
const domain_entity_1 = require("./domain.entity");
const course_entity_1 = require("./course.entity");
let Session = class Session extends base_entity_1.BaseEntityClass {
    title;
    description;
    sessionType;
    startAt;
    endAt;
    meetingUrl;
    meetingId;
    location;
    maxParticipants;
    currentParticipants;
    isRecorded;
    recordingUrl;
    isOnline;
    domain;
    course;
    host;
    participants;
};
exports.Session = Session;
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], Session.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Session.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_type', type: 'enum', enum: enums_1.SessionType }),
    (0, class_validator_1.IsEnum)(enums_1.SessionType),
    __metadata("design:type", String)
], Session.prototype, "sessionType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'start_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], Session.prototype, "startAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'end_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], Session.prototype, "endAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meeting_url', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Session.prototype, "meetingUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'meeting_id', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Session.prototype, "meetingId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'location', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Session.prototype, "location", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_participants', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], Session.prototype, "maxParticipants", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'current_participants', default: 0 }),
    __metadata("design:type", Number)
], Session.prototype, "currentParticipants", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_recorded', default: false }),
    __metadata("design:type", Boolean)
], Session.prototype, "isRecorded", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'recording_url', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], Session.prototype, "recordingUrl", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_online', default: true }),
    __metadata("design:type", Boolean)
], Session.prototype, "isOnline", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => domain_entity_1.Domain, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'domain_id' }),
    __metadata("design:type", domain_entity_1.Domain)
], Session.prototype, "domain", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], Session.prototype, "course", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'host_id' }),
    __metadata("design:type", user_entity_1.User)
], Session.prototype, "host", void 0);
__decorate([
    (0, typeorm_1.ManyToMany)(() => user_entity_1.User),
    (0, typeorm_1.JoinTable)({
        name: 'session_participants',
        joinColumn: { name: 'session_id' },
        inverseJoinColumn: { name: 'user_id' },
    }),
    __metadata("design:type", Array)
], Session.prototype, "participants", void 0);
exports.Session = Session = __decorate([
    (0, typeorm_1.Entity)('sessions')
], Session);
//# sourceMappingURL=session.entity.js.map