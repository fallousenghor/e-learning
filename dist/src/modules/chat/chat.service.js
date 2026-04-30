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
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const chat_message_entity_1 = require("../../database/entities/chat-message.entity");
let ChatService = class ChatService {
    chatMessageRepository;
    constructor(chatMessageRepository) {
        this.chatMessageRepository = chatMessageRepository;
    }
    async sendMessage(senderId, recipientId, content) {
        const message = this.chatMessageRepository.create({
            sender: { id: senderId },
            recipient: { id: recipientId },
            content,
        });
        return this.chatMessageRepository.save(message);
    }
    async getConversation(userId, otherUserId, page = 1, limit = 50) {
        const [data, total] = await this.chatMessageRepository.findAndCount({
            where: [
                { sender: { id: userId }, recipient: { id: otherUserId } },
                { sender: { id: otherUserId }, recipient: { id: userId } },
            ],
            relations: ['sender', 'recipient'],
            order: { created_at: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        return { data: data.reverse(), total };
    }
    async getConversations(userId) {
        const messages = await this.chatMessageRepository
            .createQueryBuilder('msg')
            .leftJoinAndSelect('msg.sender', 'sender')
            .leftJoinAndSelect('msg.recipient', 'recipient')
            .where('msg.senderId = :userId OR msg.recipientId = :userId', { userId })
            .orderBy('msg.created_at', 'DESC')
            .getMany();
        const conversations = {};
        for (const msg of messages) {
            const partnerId = msg.sender.id === userId ? msg.recipient.id : msg.sender.id;
            if (!conversations[partnerId]) {
                conversations[partnerId] = {
                    partner: msg.sender.id === userId ? msg.recipient : msg.sender,
                    lastMessage: msg,
                    unread: 0,
                };
            }
        }
        return Object.values(conversations);
    }
    async markAsRead(messageId) {
        await this.chatMessageRepository.update(messageId, { isRead: true });
    }
    async getUnreadCount(userId) {
        return this.chatMessageRepository.count({
            where: { recipient: { id: userId }, isRead: false },
        });
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(chat_message_entity_1.ChatMessage)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ChatService);
//# sourceMappingURL=chat.service.js.map