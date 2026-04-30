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
exports.SupportTicketService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const support_ticket_entity_1 = require("../../database/entities/support-ticket.entity");
const enums_1 = require("../../utils/enums");
let SupportTicketService = class SupportTicketService {
    ticketRepository;
    messageRepository;
    constructor(ticketRepository, messageRepository) {
        this.ticketRepository = ticketRepository;
        this.messageRepository = messageRepository;
    }
    generateTicketNumber() {
        const prefix = 'TKT';
        const year = new Date().getFullYear();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        return `${prefix}-${year}-${random}`;
    }
    async create(dto, userId) {
        const ticket = this.ticketRepository.create({
            ticketNumber: this.generateTicketNumber(),
            title: dto.title,
            description: dto.description,
            category: dto.category,
            priority: dto.priority || enums_1.TicketPriority.MEDIUM,
            status: enums_1.TicketStatus.OPEN,
            user: { id: userId },
            ...(dto.domainId && { domain: { id: dto.domainId } }),
        });
        return this.ticketRepository.save(ticket);
    }
    async findAll(page = 1, limit = 20, status, priority) {
        const where = {};
        if (status)
            where.status = status;
        if (priority)
            where.priority = priority;
        const [tickets, total] = await this.ticketRepository.findAndCount({
            where,
            relations: ['user', 'assignedTo', 'domain'],
            order: { created_at: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        return { tickets, total };
    }
    async findByUser(userId) {
        return this.ticketRepository.find({
            where: { user: { id: userId } },
            relations: ['assignedTo', 'domain'],
            order: { created_at: 'DESC' },
        });
    }
    async findOne(id) {
        const ticket = await this.ticketRepository.findOne({
            where: { id },
            relations: [
                'user',
                'assignedTo',
                'domain',
                'messages',
                'messages.sender',
            ],
        });
        if (!ticket) {
            throw new common_1.NotFoundException('Ticket not found');
        }
        return ticket;
    }
    async assign(id, assignedToId) {
        const ticket = await this.findOne(id);
        ticket.assignedTo = { id: assignedToId };
        if (ticket.status === enums_1.TicketStatus.OPEN) {
            ticket.status = enums_1.TicketStatus.IN_PROGRESS;
        }
        return this.ticketRepository.save(ticket);
    }
    async updateStatus(id, status) {
        const ticket = await this.findOne(id);
        ticket.status = status;
        if (status === enums_1.TicketStatus.RESOLVED || status === enums_1.TicketStatus.CLOSED) {
            ticket.resolvedAt = new Date();
        }
        return this.ticketRepository.save(ticket);
    }
    async addMessage(ticketId, dto, senderId) {
        const ticket = await this.findOne(ticketId);
        if (ticket.status === enums_1.TicketStatus.RESOLVED ||
            ticket.status === enums_1.TicketStatus.CLOSED) {
            ticket.status = enums_1.TicketStatus.IN_PROGRESS;
            await this.ticketRepository.update(ticket.id, {
                status: enums_1.TicketStatus.IN_PROGRESS,
                resolvedAt: undefined,
            });
            await this.ticketRepository.findOne({
                where: { id: ticket.id },
                relations: [
                    'user',
                    'assignedTo',
                    'domain',
                    'messages',
                    'messages.sender',
                ],
            });
        }
        const message = this.messageRepository.create({
            content: dto.content,
            isInternal: dto.isInternal || false,
            ticket: { id: ticketId },
            sender: { id: senderId },
        });
        return this.messageRepository.save(message);
    }
    async resolve(id, resolution) {
        const ticket = await this.findOne(id);
        ticket.status = enums_1.TicketStatus.RESOLVED;
        ticket.resolution = resolution;
        ticket.resolvedAt = new Date();
        return this.ticketRepository.save(ticket);
    }
    async remove(id) {
        const ticket = await this.findOne(id);
        await this.ticketRepository.remove(ticket);
    }
};
exports.SupportTicketService = SupportTicketService;
exports.SupportTicketService = SupportTicketService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(support_ticket_entity_1.SupportTicket)),
    __param(1, (0, typeorm_1.InjectRepository)(support_ticket_entity_1.SupportTicketMessage)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], SupportTicketService);
//# sourceMappingURL=support-ticket.service.js.map