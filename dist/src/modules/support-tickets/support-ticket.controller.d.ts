import { SupportTicketService, CreateTicketDto, CreateTicketMessageDto } from './support-ticket.service';
import { TicketStatus, TicketPriority } from '../../utils/enums';
export declare class SupportTicketController {
    private readonly supportTicketService;
    constructor(supportTicketService: SupportTicketService);
    create(dto: CreateTicketDto, userId: string): Promise<import("../../database/entities/support-ticket.entity").SupportTicket>;
    findAll(page?: number, limit?: number, status?: TicketStatus, priority?: TicketPriority): Promise<{
        tickets: import("../../database/entities/support-ticket.entity").SupportTicket[];
        total: number;
    }>;
    findMyTickets(userId: string): Promise<import("../../database/entities/support-ticket.entity").SupportTicket[]>;
    findOne(id: string): Promise<import("../../database/entities/support-ticket.entity").SupportTicket>;
    assign(id: string, body: {
        assignedToId: string;
    }): Promise<import("../../database/entities/support-ticket.entity").SupportTicket>;
    updateStatus(id: string, body: {
        status: TicketStatus;
    }): Promise<import("../../database/entities/support-ticket.entity").SupportTicket>;
    addMessage(id: string, dto: CreateTicketMessageDto, userId: string): Promise<import("../../database/entities/support-ticket.entity").SupportTicketMessage>;
    resolve(id: string, body: {
        resolution: string;
    }): Promise<import("../../database/entities/support-ticket.entity").SupportTicket>;
    remove(id: string): Promise<void>;
}
