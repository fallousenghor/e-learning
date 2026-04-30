import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import {
  SupportTicketService,
  CreateTicketDto,
  CreateTicketMessageDto,
} from './support-ticket.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole, TicketStatus, TicketPriority } from '../../utils/enums';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('support-tickets')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('support-tickets')
export class SupportTicketController {
  constructor(private readonly supportTicketService: SupportTicketService) {}

  @Post()
  async create(
    @Body() dto: CreateTicketDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.supportTicketService.create(dto, userId);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('status') status?: TicketStatus,
    @Query('priority') priority?: TicketPriority,
  ) {
    return this.supportTicketService.findAll(
      Number(page),
      Number(limit),
      status,
      priority,
    );
  }

  @Get('my')
  async findMyTickets(@CurrentUser('id') userId: string) {
    return this.supportTicketService.findByUser(userId);
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(@Param('id') id: string) {
    return this.supportTicketService.findOne(id);
  }

  @Patch(':id/assign')
  @Roles(UserRole.ADMIN)
  @ApiParam({ name: 'id', format: 'uuid' })
  async assign(
    @Param('id') id: string,
    @Body() body: { assignedToId: string },
  ) {
    return this.supportTicketService.assign(id, body.assignedToId);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  @ApiParam({ name: 'id', format: 'uuid' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: TicketStatus },
  ) {
    return this.supportTicketService.updateStatus(id, body.status);
  }

  @Post(':id/messages')
  @ApiParam({ name: 'id', format: 'uuid' })
  async addMessage(
    @Param('id') id: string,
    @Body() dto: CreateTicketMessageDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.supportTicketService.addMessage(id, dto, userId);
  }

  @Patch(':id/resolve')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  @ApiParam({ name: 'id', format: 'uuid' })
  async resolve(@Param('id') id: string, @Body() body: { resolution: string }) {
    return this.supportTicketService.resolve(id, body.resolution);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @ApiParam({ name: 'id', format: 'uuid' })
  async remove(@Param('id') id: string) {
    return this.supportTicketService.remove(id);
  }
}
