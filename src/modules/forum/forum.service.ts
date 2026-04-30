import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ForumPost } from '../../database/entities/forum-post.entity';
import { ForumReply } from '../../database/entities/forum-reply.entity';
import { CreateForumPostDto, CreateForumReplyDto } from './dto/forum.dto';

@Injectable()
export class ForumService {
  constructor(
    @InjectRepository(ForumPost)
    private forumPostRepository: Repository<ForumPost>,
    @InjectRepository(ForumReply)
    private forumReplyRepository: Repository<ForumReply>,
  ) {}

  async createPost(
    dto: CreateForumPostDto,
    userId: string,
  ): Promise<ForumPost> {
    const post = this.forumPostRepository.create({
      ...dto,
      user: { id: userId },
      course: { id: dto.courseId },
    });
    return this.forumPostRepository.save(post);
  }

  async findPosts(
    courseId?: string,
    page = 1,
    limit = 20,
  ): Promise<{ data: ForumPost[]; total: number }> {
    const queryBuilder = this.forumPostRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .leftJoinAndSelect('post.replies', 'replies')
      .leftJoinAndSelect('replies.user', 'replyUser');

    if (courseId) {
      queryBuilder.where('post.courseId = :courseId', { courseId });
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('post.isPinned', 'DESC')
      .addOrderBy('post.created_at', 'DESC')
      .getManyAndCount();

    return { data, total };
  }

  async findPostById(id: string): Promise<ForumPost> {
    const post = await this.forumPostRepository.findOne({
      where: { id },
      relations: ['user', 'replies', 'replies.user'],
    });

    if (!post) {
      throw new NotFoundException('Forum post not found');
    }

    // Increment views
    await this.forumPostRepository.increment({ id }, 'views', 1);
    return post;
  }

  async addReply(
    postId: string,
    dto: CreateForumReplyDto,
    userId: string,
  ): Promise<ForumReply> {
    const post = await this.findPostById(postId);
    const reply = this.forumReplyRepository.create({
      ...dto,
      post,
      user: { id: userId },
    });
    return this.forumReplyRepository.save(reply);
  }

  async upvoteReply(replyId: string): Promise<void> {
    await this.forumReplyRepository.increment({ id: replyId }, 'upvotes', 1);
  }

  async markAsSolution(replyId: string): Promise<void> {
    await this.forumReplyRepository.update(replyId, { isSolution: true });
  }

  async removePost(id: string): Promise<void> {
    const post = await this.findPostById(id);
    await this.forumPostRepository.remove(post);
  }

  async updatePost(
    id: string,
    dto: { title?: string; content?: string },
    userId: string,
  ): Promise<ForumPost> {
    const post = await this.findPostById(id);
    if (post.user.id !== userId) {
      throw new BadRequestException('You can only edit your own posts');
    }
    Object.assign(post, dto);
    return this.forumPostRepository.save(post);
  }

  async removeReply(id: string): Promise<void> {
    const reply = await this.forumReplyRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!reply) {
      throw new NotFoundException('Reply not found');
    }
    await this.forumReplyRepository.remove(reply);
  }

  async updateReply(
    id: string,
    dto: { content?: string },
    userId: string,
  ): Promise<ForumReply> {
    const reply = await this.forumReplyRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    if (!reply) {
      throw new NotFoundException('Reply not found');
    }
    if (reply.user.id !== userId) {
      throw new BadRequestException('You can only edit your own replies');
    }
    Object.assign(reply, dto);
    return this.forumReplyRepository.save(reply);
  }
}
