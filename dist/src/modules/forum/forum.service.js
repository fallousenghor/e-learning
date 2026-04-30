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
exports.ForumService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const forum_post_entity_1 = require("../../database/entities/forum-post.entity");
const forum_reply_entity_1 = require("../../database/entities/forum-reply.entity");
let ForumService = class ForumService {
    forumPostRepository;
    forumReplyRepository;
    constructor(forumPostRepository, forumReplyRepository) {
        this.forumPostRepository = forumPostRepository;
        this.forumReplyRepository = forumReplyRepository;
    }
    async createPost(dto, userId) {
        const post = this.forumPostRepository.create({
            ...dto,
            user: { id: userId },
            course: { id: dto.courseId },
        });
        return this.forumPostRepository.save(post);
    }
    async findPosts(courseId, page = 1, limit = 20) {
        const queryBuilder = this.forumPostRepository
            .createQueryBuilder('post')
            .leftJoinAndSelect('post.user', 'user')
            .leftJoinAndSelect('post.replies', 'replies')
            .leftJoinAndSelect('replies.user', 'replyUser');
        if (courseId) {
            queryBuilder.where('post.courseId = :courseId', { courseId });
        }
        const [data, total] = await queryBuilder
            .skip((page - 1) * limit)
            .take(limit)
            .orderBy('post.isPinned', 'DESC')
            .addOrderBy('post.created_at', 'DESC')
            .getManyAndCount();
        return { data, total };
    }
    async findPostById(id) {
        const post = await this.forumPostRepository.findOne({
            where: { id },
            relations: ['user', 'replies', 'replies.user'],
        });
        if (!post) {
            throw new common_1.NotFoundException('Forum post not found');
        }
        await this.forumPostRepository.increment({ id }, 'views', 1);
        return post;
    }
    async addReply(postId, dto, userId) {
        const post = await this.findPostById(postId);
        const reply = this.forumReplyRepository.create({
            ...dto,
            post,
            user: { id: userId },
        });
        return this.forumReplyRepository.save(reply);
    }
    async upvoteReply(replyId) {
        await this.forumReplyRepository.increment({ id: replyId }, 'upvotes', 1);
    }
    async markAsSolution(replyId) {
        await this.forumReplyRepository.update(replyId, { isSolution: true });
    }
    async removePost(id) {
        const post = await this.findPostById(id);
        await this.forumPostRepository.remove(post);
    }
    async updatePost(id, dto, userId) {
        const post = await this.findPostById(id);
        if (post.user.id !== userId) {
            throw new common_1.BadRequestException('You can only edit your own posts');
        }
        Object.assign(post, dto);
        return this.forumPostRepository.save(post);
    }
    async removeReply(id) {
        const reply = await this.forumReplyRepository.findOne({
            where: { id },
            relations: ['user'],
        });
        if (!reply) {
            throw new common_1.NotFoundException('Reply not found');
        }
        await this.forumReplyRepository.remove(reply);
    }
    async updateReply(id, dto, userId) {
        const reply = await this.forumReplyRepository.findOne({
            where: { id },
            relations: ['user'],
        });
        if (!reply) {
            throw new common_1.NotFoundException('Reply not found');
        }
        if (reply.user.id !== userId) {
            throw new common_1.BadRequestException('You can only edit your own replies');
        }
        Object.assign(reply, dto);
        return this.forumReplyRepository.save(reply);
    }
};
exports.ForumService = ForumService;
exports.ForumService = ForumService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(forum_post_entity_1.ForumPost)),
    __param(1, (0, typeorm_1.InjectRepository)(forum_reply_entity_1.ForumReply)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], ForumService);
//# sourceMappingURL=forum.service.js.map