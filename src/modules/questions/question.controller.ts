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
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { QuestionService } from './question.service';
import { CreateQuestionDto, UpdateQuestionDto } from './dto/question.dto';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';

@ApiTags('questions')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('questions')
export class QuestionController {
  constructor(private readonly questionService: QuestionService) {}

  @Post()
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  async create(@Body() dto: CreateQuestionDto) {
    return this.questionService.create(dto);
  }

  @Post('bulk')
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  async createMany(@Body() body: { questions: CreateQuestionDto[] }) {
    return this.questionService.createMany(body.questions);
  }

  @Get()
  async findAll(@Query('quizId') quizId?: string) {
    return this.questionService.findAll(quizId);
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(@Param('id') id: string) {
    return this.questionService.findOne(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  async update(@Param('id') id: string, @Body() dto: UpdateQuestionDto) {
    return this.questionService.update(id, dto);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  async remove(@Param('id') id: string) {
    return this.questionService.remove(id);
  }
}
