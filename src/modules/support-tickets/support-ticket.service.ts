import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  SupportTicket,
  SupportTicketMessage,
} from '../../database/entities/support-ticket.entity';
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

@Injectable()
export class SupportTicketService {
  constructor(
    @InjectRepository(SupportTicket)
    private ticketRepository: Repository<SupportTicket>,
    @InjectRepository(SupportTicketMessage)
    private messageRepository: Repository<SupportTicketMessage>,
  ) {}

  private generateTicketNumber(): string {
    const prefix = 'TKT';
    const year = new Date().getFullYear();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${year}-${random}`;
  }

  async create(dto: CreateTicketDto, userId: string): Promise<SupportTicket> {
    const ticket = this.ticketRepository.create({
      ticketNumber: this.generateTicketNumber(),
      title: dto.title,
      description: dto.description,
      category: dto.category,
      priority: dto.priority || TicketPriority.MEDIUM,
      status: TicketStatus.OPEN,
      user: { id: userId },
      ...(dto.domainId && { domain: { id: dto.domainId } }),
    });

    return this.ticketRepository.save(ticket);
  }

  async findAll(
    page = 1,
    limit = 20,
    status?: TicketStatus,
    priority?: TicketPriority,
  ): Promise<{ tickets: SupportTicket[]; total: number }> {
    const where: any = {};
    if (status) where.status = status;
    if (priority) where.priority = priority;

    const [tickets, total] = await this.ticketRepository.findAndCount({
      where,
      relations: ['user', 'assignedTo', 'domain'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { tickets, total };
  }

  async findByUser(userId: string): Promise<SupportTicket[]> {
    return this.ticketRepository.find({
      where: { user: { id: userId } },
      relations: ['assignedTo', 'domain'],
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: string): Promise<SupportTicket> {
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
      throw new NotFoundException('Ticket not found');
    }

    return ticket;
  }

  async assign(id: string, assignedToId: string): Promise<SupportTicket> {
    const ticket = await this.findOne(id);
    ticket.assignedTo = { id: assignedToId } as any;
    if (ticket.status === TicketStatus.OPEN) {
      ticket.status = TicketStatus.IN_PROGRESS;
    }
    return this.ticketRepository.save(ticket);
  }

  async updateStatus(id: string, status: TicketStatus): Promise<SupportTicket> {
    const ticket = await this.findOne(id);
    ticket.status = status;

    if (status === TicketStatus.RESOLVED || status === TicketStatus.CLOSED) {
      ticket.resolvedAt = new Date();
    }

    return this.ticketRepository.save(ticket);
  }

  async addMessage(
    ticketId: string,
    dto: CreateTicketMessageDto,
    senderId: string,
  ): Promise<SupportTicketMessage> {
    const ticket = await this.findOne(ticketId);

    // Reopen ticket if it was resolved/closed and a new message is added
    if (
      ticket.status === TicketStatus.RESOLVED ||
      ticket.status === TicketStatus.CLOSED
    ) {
      ticket.status = TicketStatus.IN_PROGRESS;
      await this.ticketRepository.update(ticket.id, {
        status: TicketStatus.IN_PROGRESS,
        resolvedAt: undefined,
      } as any);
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
      ticket: { id: ticketId } as any,
      sender: { id: senderId } as any,
    });

    return this.messageRepository.save(message);
  }

  async resolve(id: string, resolution: string): Promise<SupportTicket> {
    const ticket = await this.findOne(id);
    ticket.status = TicketStatus.RESOLVED;
    ticket.resolution = resolution;
    ticket.resolvedAt = new Date();
    return this.ticketRepository.save(ticket);
  }

  async remove(id: string): Promise<void> {
    const ticket = await this.findOne(id);
    await this.ticketRepository.remove(ticket);
  }
}
