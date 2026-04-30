import { Body, Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam, ApiOperation } from '@nestjs/swagger';
import { EvaluationsService } from './evaluations.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserRole } from '../../utils/enums';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';

@ApiTags('evaluations')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('evaluations')
export class EvaluationsController {
  constructor(private readonly evaluationsService: EvaluationsService) {}

  @Get()
  async getUserEvaluations(
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole,
  ) {
    if (role === UserRole.ADMIN || role === UserRole.FORMATEUR) {
      return this.evaluationsService.getAvailableEvaluations();
    }
    return this.evaluationsService.getUserEvaluations(userId);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  async createEvaluation(@Body() dto: CreateEvaluationDto) {
    return this.evaluationsService.createEvaluation(dto);
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Get evaluation details by ID' })
  async getEvaluationById(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
    @CurrentUser('role') role: UserRole,
  ) {
    return this.evaluationsService.getEvaluationById(id, userId, role);
  }

  @Get(':id/correction')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Get evaluation correction/details' })
  async getEvaluationCorrection(@Param('id') id: string, @CurrentUser('id') userId: string) {
    return this.evaluationsService.getEvaluationCorrection(id, userId);
  }
}
