import { Repository } from 'typeorm';
import { SupportTicket, SupportTicketMessage } from '../../database/entities/support-ticket.entity';
import { TicketPriority, TicketStatus } from '../../utils/enums';
export interface CreateTicketDto {
    title: string;
    description: string;
    category?: string;
    priority?: TicketPriority;
    domainId?: string;
}
export interface CreateTicketMessageDto {
    content: string;
    isInternal?: boolean;
}
export declare class SupportTicketService {
    private ticketRepository;
    private messageRepository;
    constructor(ticketRepository: Repository<SupportTicket>, messageRepository: Repository<SupportTicketMessage>);
    private generateTicketNumber;
    create(dto: CreateTicketDto, userId: string): Promise<SupportTicket>;
    findAll(page?: number, limit?: number, status?: TicketStatus, priority?: TicketPriority): Promise<{
        tickets: SupportTicket[];
        total: number;
    }>;
    findByUser(userId: string): Promise<SupportTicket[]>;
    findOne(id: string): Promise<SupportTicket>;
    assign(id: string, assignedToId: string): Promise<SupportTicket>;
    updateStatus(id: string, status: TicketStatus): Promise<SupportTicket>;
    addMessage(ticketId: string, dto: CreateTicketMessageDto, senderId: string): Promise<SupportTicketMessage>;
    resolve(id: string, resolution: string): Promise<SupportTicket>;
    remove(id: string): Promise<void>;
}
