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
exports.ForumReply = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const forum_post_entity_1 = require("./forum-post.entity");
const user_entity_1 = require("./user.entity");
let ForumReply = class ForumReply extends base_entity_1.BaseEntityClass {
    content;
    isSolution;
    upvotes;
    post;
    user;
};
exports.ForumReply = ForumReply;
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], ForumReply.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_solution', default: false }),
    __metadata("design:type", Boolean)
], ForumReply.prototype, "isSolution", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], ForumReply.prototype, "upvotes", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => forum_post_entity_1.ForumPost, (post) => post.replies, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'post_id' }),
    __metadata("design:type", forum_post_entity_1.ForumPost)
], ForumReply.prototype, "post", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.forumReplies, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], ForumReply.prototype, "user", void 0);
exports.ForumReply = ForumReply = __decorate([
    (0, typeorm_1.Entity)('forum_replies')
], ForumReply);
//# sourceMappingURL=forum-reply.entity.js.map