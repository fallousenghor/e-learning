import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  async findByUser(
    @CurrentUser('id') userId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ) {
    return this.notificationService.findByUser(userId, page, limit);
  }

  @Get('unread-count')
  async getUnreadCount(@CurrentUser('id') userId: string) {
    return { count: await this.notificationService.getUnreadCount(userId) };
  }

  @Get('unread/count')
  async getUnreadCountLegacy(@CurrentUser('id') userId: string) {
    return { count: await this.notificationService.getUnreadCount(userId) };
  }

  @Patch(':id/read')
  async markAsRead(@Param('id') id: string, @CurrentUser('id') userId: string) {
    await this.notificationService.markAsRead(id, userId);
    return;
  }

  @Post(':id/read')
  async markAsReadLegacy(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    await this.notificationService.markAsRead(id, userId);
    return;
  }

  @Patch('read-all')
  async markAllAsRead(@CurrentUser('id') userId: string) {
    await this.notificationService.markAllAsRead(userId);
    return;
  }

  @Post('read-all')
  async markAllAsReadLegacy(@CurrentUser('id') userId: string) {
    await this.notificationService.markAllAsRead(userId);
    return;
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser('id') userId: string) {
    await this.notificationService.remove(id, userId);
    return { message: 'Notification deleted' };
  }
}
