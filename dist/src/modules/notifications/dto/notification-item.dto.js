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
exports.NotificationItemDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class NotificationItemDto {
    id;
    type;
    message;
    time;
    read;
    title;
    link;
    sender;
}
exports.NotificationItemDto = NotificationItemDto;
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: [
            'session', 'quiz', 'certificate', 'announcement',
            'COURSE_ENROLLED', 'PAYMENT_COMPLETED', 'PAYMENT_REMINDER',
            'ASSIGNMENT_SUBMITTED', 'ASSIGNMENT_GRADED', 'ASSIGNMENT_REJECTED',
            'QUIZ_COMPLETED', 'QUIZ_FAILED', 'DEADLINE_REMINDER', 'COURSE_ANNOUNCEMENT',
            'NEW_LESSON_AVAILABLE', 'SESSION_SCHEDULED', 'FORUM_REPLY', 'FORUM_UPVOTE',
            'FORUM_POST_APPROVED', 'CHAT_MESSAGE', 'CERTIFICATE_ISSUED', 'CERTIFICATE_READY',
            'CERTIFICATE_REVOKED', 'INTERNSHIP_ASSIGNED', 'INTERNSHIP_VALIDATED',
            'ACCOUNT_ACTIVATED', 'ACCOUNT_SUSPENDED', 'PASSWORD_CHANGED', 'SYSTEM', 'WEEKLY_PROGRESS_REPORT'
        ] }),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)(),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "time", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ default: false }),
    __metadata("design:type", Boolean)
], NotificationItemDto.prototype, "read", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "title", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", String)
], NotificationItemDto.prototype, "link", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    __metadata("design:type", Object)
], NotificationItemDto.prototype, "sender", void 0);
//# sourceMappingURL=notification-item.dto.js.map