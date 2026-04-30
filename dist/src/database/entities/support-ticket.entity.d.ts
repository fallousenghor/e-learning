import { BaseEntityClass } from './base.entity';
import { TicketPriority, TicketStatus } from '../../utils/enums';
import { User } from './user.entity';
import { Domain } from './domain.entity';
export declare class SupportTicket extends BaseEntityClass {
    ticketNumber: string;
    title: string;
    description: string;
    category: string;
    priority: TicketPriority;
    status: TicketStatus;
    resolution: string;
    resolvedAt: Date;
    user: User;
    assignedTo: User;
    domain: Domain;
    messages: SupportTicketMessage[];
}
export declare class SupportTicketMessage extends BaseEntityClass {
    content: string;
    isInternal: boolean;
    ticket: SupportTicket;
    sender: User;
}
