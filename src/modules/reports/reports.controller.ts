import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ReportsService, DashboardOverviewDto, FormationStatsDto, StudentStatsDto, SessionStatsDto } from './reports.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { RolesGuard } from '../../common/guards/roles.guard';

@ApiTags('reports')
@ApiBearerAuth()
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  /**
   * Get overview dashboard statistics (admin only)
   */
  @Get('overview')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get dashboard overview statistics' })
  async getDashboardOverview(): Promise<DashboardOverviewDto> {
    return this.reportsService.getDashboardOverview();
  }

  /**
   * Get statistics for all formations (admin only)
   */
  @Get('formations')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get formation statistics' })
  async getFormationStats(): Promise<FormationStatsDto[]> {
    return this.reportsService.getFormationStats();
  }

  /**
   * Get statistics for all students (admin only)
   */
  @Get('students')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get student statistics' })
  async getStudentStats(): Promise<StudentStatsDto[]> {
    return this.reportsService.getStudentStats();
  }

  /**
   * Get statistics for sessions (admin only)
   */
  @Get('sessions')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Get session statistics' })
  async getSessionStats(): Promise<SessionStatsDto> {
    return this.reportsService.getSessionStats();
  }
}
