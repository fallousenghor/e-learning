import { Body, Controller, Get, Param, Post, Patch, Delete, UseGuards } from '@nestjs/common';
import { ApiTags, ApiParam, ApiOperation } from '@nestjs/swagger';
import { FormationsService } from './formations.service';
import { Public } from '../../common/decorators/public.decorator';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { CreateDomainDto, UpdateDomainDto } from '../domains/dto/domain.dto';

@ApiTags('formations')
@Controller('formations')
export class FormationsController {
  constructor(private readonly formationsService: FormationsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List all formations with courses/modules' })
  async findAll() {
    return this.formationsService.findAll();
  }

  @Public()
  @Get(':slug')
  @ApiParam({ name: 'slug', type: 'string' })
  @ApiOperation({ summary: 'Get formation by slug with courses/modules' })
  async findBySlug(@Param('slug') slug: string) {
    return this.formationsService.findBySlug(slug);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Create a formation' })
  async create(@Body() dto: CreateDomainDto) {
    return this.formationsService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Update a formation' })
  async update(@Param('id') id: string, @Body() dto: UpdateDomainDto) {
    return this.formationsService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Delete a formation' })
  async remove(@Param('id') id: string) {
    await this.formationsService.remove(id);
    return { message: 'Formation deleted successfully' };
  }
}
