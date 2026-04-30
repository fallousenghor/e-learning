import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { QuizService } from './quiz.service';
import { CreateQuizDto } from './dto/quiz.dto';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('quizzes')
@Controller('quizzes')
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Public()
  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(@Param('id') id: string) {
    return this.quizService.findOne(id);
  }

  @ApiBearerAuth()
  @Post(':id/start')
  @UseGuards(AuthGuard('jwt'))
  @ApiParam({ name: 'id', format: 'uuid' })
  async startQuiz(@Param('id') id: string) {
    return this.quizService.startQuiz(id);
  }

  @ApiBearerAuth()
  @Post(':id/submit')
  @UseGuards(AuthGuard('jwt'))
  @ApiParam({ name: 'id', format: 'uuid' })
  async submitAnswers(
    @Param('id') id: string,
    @Body() body: { answers: any[]; timeSpentSeconds?: number },
    @CurrentUser('id') userId: string,
  ) {
    return this.quizService.submitAnswers(
      id,
      body.answers,
      userId,
      body.timeSpentSeconds,
    );
  }

  @ApiBearerAuth()
  @Get('results')
  async getUserResults(@CurrentUser('id') userId: string) {
    return this.quizService.getUserResults(userId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Post()
  async create(@Body() body: { dto: CreateQuizDto; lessonId: string }) {
    return this.quizService.create(body.dto, body.lessonId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async update(@Param('id') id: string, @Body() dto: Partial<CreateQuizDto>) {
    return this.quizService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.FORMATEUR, UserRole.ADMIN)
  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async remove(@Param('id') id: string) {
    return this.quizService.remove(id);
  }
}
