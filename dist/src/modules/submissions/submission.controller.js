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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmissionController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const submission_service_1 = require("./submission.service");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const enums_1 = require("../../utils/enums");
const passport_1 = require("@nestjs/passport");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let SubmissionController = class SubmissionController {
    submissionService;
    constructor(submissionService) {
        this.submissionService = submissionService;
    }
    async create(body, userId) {
        return this.submissionService.create(userId, body.lessonId, body.fileUrl);
    }
    async findByUser(userId) {
        return this.submissionService.findByUser(userId);
    }
    async findOne(id) {
        return this.submissionService.findOne(id);
    }
    async findByCourse(courseId) {
        return this.submissionService.findByCourse(courseId);
    }
    async grade(id, body, gradedById) {
        return this.submissionService.grade(id, body.score, body.feedback, gradedById);
    }
    async remove(id) {
        return this.submissionService.remove(id);
    }
};
exports.SubmissionController = SubmissionController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], SubmissionController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubmissionController.prototype, "findByUser", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubmissionController.prototype, "findOne", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.UserRole.FORMATEUR, enums_1.UserRole.ADMIN),
    (0, common_1.Get)('course/:courseId'),
    (0, swagger_1.ApiParam)({ name: 'courseId', format: 'uuid' }),
    __param(0, (0, common_1.Param)('courseId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubmissionController.prototype, "findByCourse", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.UserRole.FORMATEUR, enums_1.UserRole.ADMIN),
    (0, common_1.Post)(':id/grade'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], SubmissionController.prototype, "grade", null);
__decorate([
    (0, roles_decorator_1.Roles)(enums_1.UserRole.FORMATEUR, enums_1.UserRole.ADMIN),
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], SubmissionController.prototype, "remove", null);
exports.SubmissionController = SubmissionController = __decorate([
    (0, swagger_1.ApiTags)('submissions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, common_1.Controller)('submissions'),
    __metadata("design:paramtypes", [submission_service_1.SubmissionService])
], SubmissionController);
//# sourceMappingURL=submission.controller.js.map