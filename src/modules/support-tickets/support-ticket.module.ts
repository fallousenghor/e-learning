import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SupportTicketController } from './support-ticket.controller';
import { SupportTicketService } from './support-ticket.service';
import {
  SupportTicket,
  SupportTicketMessage,
} from '../../database/entities/support-ticket.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SupportTicket, SupportTicketMessage])],
  controllers: [SupportTicketController],
  providers: [SupportTicketService],
  exports: [SupportTicketService],
})
export class SupportTicketModule {}
