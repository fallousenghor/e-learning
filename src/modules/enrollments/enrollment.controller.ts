import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { EnrollmentService } from './enrollment.service';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';

@ApiTags('enrollments')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('enrollments')
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  @Post()
  async create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateEnrollmentDto,
  ) {
    return this.enrollmentService.create(userId, dto);
  }

  @Get()
  @Roles(UserRole.ADMIN)
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('status') status?: string,
  ) {
    return this.enrollmentService.findAll(page, limit, status as any);
  }

  @Get('my')
  async findByUser(@CurrentUser('id') userId: string) {
    return this.enrollmentService.findByUser(userId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.enrollmentService.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateEnrollmentDto) {
    return this.enrollmentService.update(id, dto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async remove(@Param('id') id: string) {
    return this.enrollmentService.remove(id);
  }

  @Get('domain/:domainId')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  async findByDomain(@Param('domainId') domainId: string) {
    return this.enrollmentService.findByDomain(domainId);
  }

  @Get('stats/overview')
  @Roles(UserRole.ADMIN)
  async getStats(@Query('domainId') domainId?: string) {
    return this.enrollmentService.getStats(domainId);
  }
}
