import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ProgressService } from './progress.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('progress')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Post(':lessonId/view')
  @ApiParam({ name: 'lessonId', format: 'uuid' })
  async trackView(
    @Param('lessonId') lessonId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.progressService.trackProgress(userId, lessonId);
  }

  @Post(':lessonId/complete')
  @ApiParam({ name: 'lessonId', format: 'uuid' })
  async markComplete(
    @Param('lessonId') lessonId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.progressService.markComplete(userId, lessonId);
  }

  @Get('user/:userId')
  @ApiParam({ name: 'userId', format: 'uuid' })
  async getUserProgress(@Param('userId') userId: string) {
    return this.progressService.getUserProgress(userId);
  }
}
