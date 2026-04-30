import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('chat')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('messages')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post()
  async sendMessage(
    @Body() body: { recipientId: string; content: string },
    @CurrentUser('id') senderId: string,
  ) {
    return this.chatService.sendMessage(
      senderId,
      body.recipientId,
      body.content,
    );
  }

  @Get('conversations')
  async getConversations(@CurrentUser('id') userId: string) {
    return this.chatService.getConversations(userId);
  }

  @Get(':conversationId')
  @ApiParam({ name: 'conversationId', format: 'uuid' })
  async getConversation(
    @Param('conversationId') otherUserId: string,
    @CurrentUser('id') userId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    return this.chatService.getConversation(
      userId,
      otherUserId,
      Number(page),
      Number(limit),
    );
  }

  @Post(':id/read')
  @ApiParam({ name: 'id', format: 'uuid' })
  async markAsRead(@Param('id') messageId: string) {
    return this.chatService.markAsRead(messageId);
  }

  @Get('unread/count')
  async getUnreadCount(@CurrentUser('id') userId: string) {
    return this.chatService.getUnreadCount(userId);
  }
}
