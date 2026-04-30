import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('analytics')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles(UserRole.ADMIN)
  async getDashboardKPIs() {
    return this.analyticsService.getDashboardKPIs();
  }

  @Get('revenue')
  @Roles(UserRole.ADMIN)
  async getRevenueAnalytics(
    @Query('period') period: 'daily' | 'weekly' | 'monthly' = 'monthly',
  ) {
    return this.analyticsService.getRevenueAnalytics(period);
  }

  @Get('revenue/by-domain')
  @Roles(UserRole.ADMIN)
  async getRevenueByDomain() {
    return this.analyticsService.getRevenueByDomain();
  }

  @Get('users/growth')
  @Roles(UserRole.ADMIN)
  async getUserGrowth(
    @Query('period') period: 'daily' | 'weekly' | 'monthly' = 'monthly',
  ) {
    return this.analyticsService.getUserGrowth(period);
  }

  @Get('courses/completion')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  async getCourseCompletionRates() {
    return this.analyticsService.getCourseCompletionRates();
  }

  @Get('quizzes/performance')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  async getQuizPerformance(@Query('domainId') domainId?: string) {
    return this.analyticsService.getQuizPerformance(domainId);
  }

  @Get('progress/by-domain')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  async getStudentProgressByDomain(@Query('domainId') domainId: string) {
    return this.analyticsService.getStudentProgressByDomain(domainId);
  }

  @Get('formateur/stats')
  @Roles(UserRole.FORMATEUR)
  async getFormateurStats(@CurrentUser('id') formateurId: string) {
    return this.analyticsService.getFormateurStats(formateurId);
  }

  @Get('forum/activity')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  async getForumActivity() {
    return this.analyticsService.getForumActivity();
  }
}
