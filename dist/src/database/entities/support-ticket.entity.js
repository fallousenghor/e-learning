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
exports.SupportTicketMessage = exports.SupportTicket = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const user_entity_1 = require("./user.entity");
const domain_entity_1 = require("./domain.entity");
let SupportTicket = class SupportTicket extends base_entity_1.BaseEntityClass {
    ticketNumber;
    title;
    description;
    category;
    priority;
    status;
    resolution;
    resolvedAt;
    user;
    assignedTo;
    domain;
    messages;
};
exports.SupportTicket = SupportTicket;
__decorate([
    (0, typeorm_1.Column)({ name: 'ticket_number', unique: true }),
    __metadata("design:type", String)
], SupportTicket.prototype, "ticketNumber", void 0);
__decorate([
    (0, typeorm_1.Column)(),
    __metadata("design:type", String)
], SupportTicket.prototype, "title", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], SupportTicket.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'category', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SupportTicket.prototype, "category", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'priority',
        type: 'enum',
        enum: enums_1.TicketPriority,
        default: enums_1.TicketPriority.MEDIUM,
    }),
    (0, class_validator_1.IsEnum)(enums_1.TicketPriority),
    __metadata("design:type", String)
], SupportTicket.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'status',
        type: 'enum',
        enum: enums_1.TicketStatus,
        default: enums_1.TicketStatus.OPEN,
    }),
    (0, class_validator_1.IsEnum)(enums_1.TicketStatus),
    __metadata("design:type", String)
], SupportTicket.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'resolution', type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], SupportTicket.prototype, "resolution", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'resolved_at', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], SupportTicket.prototype, "resolvedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], SupportTicket.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'assigned_to_id' }),
    __metadata("design:type", user_entity_1.User)
], SupportTicket.prototype, "assignedTo", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => domain_entity_1.Domain, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'domain_id' }),
    __metadata("design:type", domain_entity_1.Domain)
], SupportTicket.prototype, "domain", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => SupportTicketMessage, (message) => message.ticket),
    __metadata("design:type", Array)
], SupportTicket.prototype, "messages", void 0);
exports.SupportTicket = SupportTicket = __decorate([
    (0, typeorm_1.Entity)('support_tickets')
], SupportTicket);
let SupportTicketMessage = class SupportTicketMessage extends base_entity_1.BaseEntityClass {
    content;
    isInternal;
    ticket;
    sender;
};
exports.SupportTicketMessage = SupportTicketMessage;
__decorate([
    (0, typeorm_1.Column)({ type: 'text' }),
    __metadata("design:type", String)
], SupportTicketMessage.prototype, "content", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'is_internal', default: false }),
    __metadata("design:type", Boolean)
], SupportTicketMessage.prototype, "isInternal", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => SupportTicket, (ticket) => ticket.messages, {
        onDelete: 'CASCADE',
    }),
    (0, typeorm_1.JoinColumn)({ name: 'ticket_id' }),
    __metadata("design:type", SupportTicket)
], SupportTicketMessage.prototype, "ticket", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { onDelete: 'CASCADE' }),
    (0, typeorm_1.JoinColumn)({ name: 'sender_id' }),
    __metadata("design:type", user_entity_1.User)
], SupportTicketMessage.prototype, "sender", void 0);
exports.SupportTicketMessage = SupportTicketMessage = __decorate([
    (0, typeorm_1.Entity)('support_ticket_messages')
], SupportTicketMessage);
//# sourceMappingURL=support-ticket.entity.js.map