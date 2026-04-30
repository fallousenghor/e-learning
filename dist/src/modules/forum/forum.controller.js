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
exports.ForumController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const forum_service_1 = require("./forum.service");
const forum_dto_1 = require("./dto/forum.dto");
const passport_1 = require("@nestjs/passport");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let ForumController = class ForumController {
    forumService;
    constructor(forumService) {
        this.forumService = forumService;
    }
    async createPost(dto, userId) {
        return this.forumService.createPost(dto, userId);
    }
    async findPosts(courseId, page = 1, limit = 20) {
        return this.forumService.findPosts(courseId, Number(page), Number(limit));
    }
    async findPost(id) {
        return this.forumService.findPostById(id);
    }
    async addReply(postId, dto, userId) {
        return this.forumService.addReply(postId, dto, userId);
    }
    async upvoteReply(replyId) {
        return this.forumService.upvoteReply(replyId);
    }
    async markAsSolution(replyId) {
        return this.forumService.markAsSolution(replyId);
    }
    async removePost(id) {
        return this.forumService.removePost(id);
    }
    async updatePost(id, dto, userId) {
        return this.forumService.updatePost(id, dto, userId);
    }
    async removeReply(id) {
        return this.forumService.removeReply(id);
    }
    async updateReply(id, dto, userId) {
        return this.forumService.updateReply(id, dto, userId);
    }
};
exports.ForumController = ForumController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [forum_dto_1.CreateForumPostDto, String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "createPost", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('courseId')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "findPosts", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "findPost", null);
__decorate([
    (0, common_1.Post)(':id/replies'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, forum_dto_1.CreateForumReplyDto, String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "addReply", null);
__decorate([
    (0, common_1.Post)('replies/:id/upvote'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "upvoteReply", null);
__decorate([
    (0, common_1.Post)('replies/:id/solution'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "markAsSolution", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "removePost", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "updatePost", null);
__decorate([
    (0, common_1.Delete)('replies/:id'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "removeReply", null);
__decorate([
    (0, common_1.Patch)('replies/:id'),
    (0, swagger_1.ApiParam)({ name: 'id', format: 'uuid' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], ForumController.prototype, "updateReply", null);
exports.ForumController = ForumController = __decorate([
    (0, swagger_1.ApiTags)('forum'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, common_1.Controller)('forum'),
    __metadata("design:paramtypes", [forum_service_1.ForumService])
], ForumController);
//# sourceMappingURL=forum.controller.js.map