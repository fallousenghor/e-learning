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
import { CourseService } from './course.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('courses')
@Controller('courses')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @Public()
  @Get('domain/:domainId')
  @ApiParam({ name: 'domainId', format: 'uuid' })
  async findByDomainId(
    @Param('domainId') domainId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.courseService.findByDomainId(
      domainId,
      Number(page),
      Number(limit),
    );
  }

  @Public()
  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(@Param('id') id: string) {
    return this.courseService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Post()
  async create(
    @Body() dto: CreateCourseDto,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.courseService.create(dto, user);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCourseDto,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.courseService.update(id, dto, user);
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
    return this.courseService.remove(id, user);
  }
}
