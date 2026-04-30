import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ForumService } from './forum.service';
import { CreateForumPostDto, CreateForumReplyDto } from './dto/forum.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('forum')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('forum')
export class ForumController {
  constructor(private readonly forumService: ForumService) {}

  @Post()
  async createPost(
    @Body() dto: CreateForumPostDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.forumService.createPost(dto, userId);
  }

  @Get()
  async findPosts(
    @Query('courseId') courseId?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
  ) {
    return this.forumService.findPosts(courseId, Number(page), Number(limit));
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findPost(@Param('id') id: string) {
    return this.forumService.findPostById(id);
  }

  @Post(':id/replies')
  @ApiParam({ name: 'id', format: 'uuid' })
  async addReply(
    @Param('id') postId: string,
    @Body() dto: CreateForumReplyDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.forumService.addReply(postId, dto, userId);
  }

  @Post('replies/:id/upvote')
  @ApiParam({ name: 'id', format: 'uuid' })
  async upvoteReply(@Param('id') replyId: string) {
    return this.forumService.upvoteReply(replyId);
  }

  @Post('replies/:id/solution')
  @ApiParam({ name: 'id', format: 'uuid' })
  async markAsSolution(@Param('id') replyId: string) {
    return this.forumService.markAsSolution(replyId);
  }

  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async removePost(@Param('id') id: string) {
    return this.forumService.removePost(id);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async updatePost(
    @Param('id') id: string,
    @Body() dto: { title?: string; content?: string },
    @CurrentUser('id') userId: string,
  ) {
    return this.forumService.updatePost(id, dto, userId);
  }

  @Delete('replies/:id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async removeReply(@Param('id') id: string) {
    return this.forumService.removeReply(id);
  }

  @Patch('replies/:id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async updateReply(
    @Param('id') id: string,
    @Body() dto: { content?: string },
    @CurrentUser('id') userId: string,
  ) {
    return this.forumService.updateReply(id, dto, userId);
  }
}
