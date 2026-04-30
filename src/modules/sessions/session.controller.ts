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
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import {
  SessionService,
  CreateSessionFrontendDto,
  CreateSessionDto,
  UpdateSessionDto,
} from './session.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole, SessionType } from '../../utils/enums';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('sessions')
@Controller('sessions')
export class SessionController {
  constructor(private readonly sessionService: SessionService) {}

  @Public()
  @Get()
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('type') type?: SessionType,
  ) {
    return this.sessionService.findAll(Number(page), Number(limit), type);
  }

  @Public()
  @Get('upcoming')
  async upcoming(@Query('limit') limit = 10) {
    return this.sessionService.upcoming(Number(limit));
  }

  @Public()
  @Get('domain/:domainId')
  @ApiParam({ name: 'domainId', format: 'uuid' })
  async findByDomain(@Param('domainId') domainId: string) {
    return this.sessionService.findByDomain(domainId);
  }

  @Public()
  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(@Param('id') id: string) {
    return this.sessionService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Post()
  async create(@Body() dto: CreateSessionDto | CreateSessionFrontendDto) {
    if ('date' in dto && 'time' in dto && 'durationMinutes' in dto) {
      return this.sessionService.createFromFrontend(dto);
    }
    return this.sessionService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async update(@Param('id') id: string, @Body() dto: UpdateSessionDto) {
    return this.sessionService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async remove(@Param('id') id: string) {
    return this.sessionService.remove(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post(':id/register')
  @ApiParam({ name: 'id', format: 'uuid' })
  async register(
    @Param('id') id: string,
    @Body() body: { userId: string },
    @CurrentUser('id') currentUserId: string,
    @CurrentUser('role') currentUserRole: UserRole,
  ) {
    if (currentUserRole !== UserRole.ADMIN && body.userId !== currentUserId) {
      throw new ForbiddenException(
        'You can only register yourself to a session unless you are an admin',
      );
    }
    return this.sessionService.registerParticipant(id, body.userId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Delete(':id/unregister')
  @ApiParam({ name: 'id', format: 'uuid' })
  async unregister(
    @Param('id') id: string,
    @Body() body: { userId: string },
    @CurrentUser('id') currentUserId: string,
    @CurrentUser('role') currentUserRole: UserRole,
  ) {
    if (currentUserRole !== UserRole.ADMIN && body.userId !== currentUserId) {
      throw new ForbiddenException(
        'You can only unregister yourself from a session unless you are an admin',
      );
    }
    return this.sessionService.removeParticipant(id, body.userId);
  }
}
