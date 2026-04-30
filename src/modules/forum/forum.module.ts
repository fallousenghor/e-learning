import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ForumPost } from '../../database/entities/forum-post.entity';
import { ForumReply } from '../../database/entities/forum-reply.entity';
import { ForumService } from './forum.service';
import { ForumController } from './forum.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ForumPost, ForumReply])],
  controllers: [ForumController],
  providers: [ForumService],
  exports: [ForumService],
})
export class ForumModule {}
