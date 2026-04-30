import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { SubmissionService } from './submission.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('submissions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('submissions')
export class SubmissionController {
  constructor(private readonly submissionService: SubmissionService) {}

  @Post()
  async create(
    @Body() body: { lessonId: string; fileUrl: string },
    @CurrentUser('id') userId: string,
  ) {
    return this.submissionService.create(userId, body.lessonId, body.fileUrl);
  }

  @Get()
  async findByUser(@CurrentUser('id') userId: string) {
    return this.submissionService.findByUser(userId);
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(@Param('id') id: string) {
    return this.submissionService.findOne(id);
  }

  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Get('course/:courseId')
  @ApiParam({ name: 'courseId', format: 'uuid' })
  async findByCourse(@Param('courseId') courseId: string) {
    return this.submissionService.findByCourse(courseId);
  }

  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Post(':id/grade')
  @ApiParam({ name: 'id', format: 'uuid' })
  async grade(
    @Param('id') id: string,
    @Body() body: { score: number; feedback: string },
    @CurrentUser('id') gradedById: string,
  ) {
    return this.submissionService.grade(
      id,
      body.score,
      body.feedback,
      gradedById,
    );
  }

  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async remove(@Param('id') id: string) {
    return this.submissionService.remove(id);
  }
}
