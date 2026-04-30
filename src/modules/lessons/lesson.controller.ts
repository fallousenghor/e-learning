import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { LessonService } from './lesson.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('lessons')
@Controller('lessons')
export class LessonController {
  constructor(private readonly lessonService: LessonService) {}

  @Public()
  @Get('course/:courseId')
  @ApiParam({ name: 'courseId', format: 'uuid' })
  async findByCourseId(@Param('courseId') courseId: string) {
    return this.lessonService.findByCourseId(courseId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Get('course/:courseId/all')
  @ApiParam({ name: 'courseId', format: 'uuid' })
  async findByCourseIdForProfessor(@Param('courseId') courseId: string) {
    return this.lessonService.findByCourseId(courseId, true);
  }

  @Public()
  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(@Param('id') id: string) {
    return this.lessonService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Post()
  async create(
    @Body() dto: CreateLessonDto,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.lessonService.create(dto, user);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateLessonDto,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.lessonService.update(id, dto, user);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.lessonService.remove(id, user);
  }
}
