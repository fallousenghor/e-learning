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
exports.ForumPost = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const course_entity_1 = require("./course.entity");
const user_entity_1 = require("./user.entity");
const forum_reply_entity_1 = require("./forum-reply.entity");
let ForumPost = class ForumPost extends base_entity_1.BaseEntityClass {
    title;
    content;
    isPinned;
    views;
    course;
    user;
    replies;
};
exports.ForumPost = ForumPost;
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], ForumPost.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ForumPost.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_pinned', default: false }),
    __metadata("design:type", Boolean)
], ForumPost.prototype, "isPinned", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ForumPost.prototype, "views", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => course_entity_1.Course, (course) => course.forumPosts, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'course_id' }),
    __metadata("design:type", course_entity_1.Course)
], ForumPost.prototype, "course", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.forumPosts, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], ForumPost.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => forum_reply_entity_1.ForumReply, (reply) => reply.post, { cascade: true }),
    __metadata("design:type", Array)
], ForumPost.prototype, "replies", void 0);
exports.ForumPost = ForumPost = __decorate([
    (0, typeorm_1.Entity)('forum_posts')
], ForumPost);
//# sourceMappingURL=forum-post.entity.js.map