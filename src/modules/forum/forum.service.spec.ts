import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { ForumService } from './forum.service';
import { ForumPost } from '../../database/entities/forum-post.entity';
import { ForumReply } from '../../database/entities/forum-reply.entity';
import { CreateForumPostDto, CreateForumReplyDto } from './dto/forum.dto';

describe('ForumService', () => {
  let service: ForumService;
  let forumPostRepository: any;
  let forumReplyRepository: any;

  const mockPost: any = {
    id: 'post-1',
    title: 'Test Post',
    content: 'Test content',
    courseId: 'course-1',
    user: { id: 'user-1', firstName: 'John' },
    course: { id: 'course-1', title: 'Test Course' },
    isPinned: false,
    views: 0,
    replies: [],
  };

  const mockReply: any = {
    id: 'reply-1',
    content: 'Test reply',
    post: mockPost,
    user: { id: 'user-1' },
    isSolution: false,
    upvotes: 0,
  };

  const createPostDto: CreateForumPostDto = {
    title: 'Test Post',
    content: 'Test content',
    courseId: 'course-1',
  };

  const createReplyDto: CreateForumReplyDto = {
    content: 'Test reply',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ForumService,
        {
          provide: getRepositoryToken(ForumPost),
          useValue: {
            create: jest.fn((dto) => dto),
            save: jest.fn((dto) => ({ ...dto, id: 'post-1' })),
            findOne: jest.fn(),
            remove: jest.fn(),
            increment: jest.fn(),
            createQueryBuilder: jest.fn(),
          },
        },
        {
          provide: getRepositoryToken(ForumReply),
          useValue: {
            create: jest.fn((dto) => dto),
            save: jest.fn((dto) => ({ ...dto, id: 'reply-1' })),
            findOne: jest.fn(),
            remove: jest.fn(),
            update: jest.fn(),
            increment: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<ForumService>(ForumService);
    forumPostRepository = module.get(getRepositoryToken(ForumPost));
    forumReplyRepository = module.get(getRepositoryToken(ForumReply));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createPost', () => {
    it('should create a new forum post', async () => {
      const result = await service.createPost(createPostDto, 'user-1');

      expect(forumPostRepository.create).toHaveBeenCalledWith({
        ...createPostDto,
        user: { id: 'user-1' },
        course: { id: 'course-1' },
      });
      expect(forumPostRepository.save).toHaveBeenCalled();
    });
  });

  describe('findPostById', () => {
    it('should return a post by id and increment views', async () => {
      forumPostRepository.findOne.mockResolvedValue(mockPost);

      const result = await service.findPostById('post-1');

      expect(result).toBe(mockPost);
      expect(forumPostRepository.increment).toHaveBeenCalledWith(
        { id: 'post-1' },
        'views',
        1,
      );
    });

    it('should throw NotFoundException if post not found', async () => {
      forumPostRepository.findOne.mockResolvedValue(null);

      await expect(service.findPostById('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('addReply', () => {
    it('should add a reply to a post', async () => {
      forumPostRepository.findOne.mockResolvedValue(mockPost);

      const result = await service.addReply('post-1', createReplyDto, 'user-1');

      expect(forumReplyRepository.create).toHaveBeenCalledWith({
        ...createReplyDto,
        post: mockPost,
        user: { id: 'user-1' },
      });
      expect(forumReplyRepository.save).toHaveBeenCalled();
    });
  });

  describe('upvoteReply', () => {
    it('should increment reply upvotes', async () => {
      await service.upvoteReply('reply-1');

      expect(forumReplyRepository.increment).toHaveBeenCalledWith(
        { id: 'reply-1' },
        'upvotes',
        1,
      );
    });
  });

  describe('markAsSolution', () => {
    it('should mark a reply as solution', async () => {
      await service.markAsSolution('reply-1');

      expect(forumReplyRepository.update).toHaveBeenCalledWith('reply-1', {
        isSolution: true,
      });
    });
  });

  describe('updatePost', () => {
    it('should update own post', async () => {
      forumPostRepository.findOne.mockResolvedValue(mockPost);
      forumPostRepository.save.mockResolvedValue({
        ...mockPost,
        title: 'Updated Title',
      });

      const result = await service.updatePost(
        'post-1',
        { title: 'Updated Title' },
        'user-1',
      );

      expect(result.title).toBe('Updated Title');
      expect(forumPostRepository.save).toHaveBeenCalled();
    });

    it('should throw if not the author', async () => {
      forumPostRepository.findOne.mockResolvedValue(mockPost);

      await expect(
        service.updatePost('post-1', { title: 'Updated' }, 'other-user'),
      ).rejects.toThrow('You can only edit your own posts');
    });
  });

  describe('updateReply', () => {
    it('should update own reply', async () => {
      forumReplyRepository.findOne.mockResolvedValue(mockReply);
      forumReplyRepository.save.mockResolvedValue({
        ...mockReply,
        content: 'Updated content',
      });

      const result = await service.updateReply(
        'reply-1',
        { content: 'Updated content' },
        'user-1',
      );

      expect(result.content).toBe('Updated content');
    });

    it('should throw if not the author', async () => {
      forumReplyRepository.findOne.mockResolvedValue(mockReply);

      await expect(
        service.updateReply('reply-1', { content: 'Updated' }, 'other-user'),
      ).rejects.toThrow('You can only edit your own replies');
    });

    it('should throw if reply not found', async () => {
      forumReplyRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateReply('nonexistent', {}, 'user-1'),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('removePost', () => {
    it('should remove a post', async () => {
      forumPostRepository.findOne.mockResolvedValue(mockPost);

      await service.removePost('post-1');

      expect(forumPostRepository.remove).toHaveBeenCalledWith(mockPost);
    });
  });

  describe('removeReply', () => {
    it('should remove a reply', async () => {
      forumReplyRepository.findOne.mockResolvedValue(mockReply);

      await service.removeReply('reply-1');

      expect(forumReplyRepository.remove).toHaveBeenCalledWith(mockReply);
    });

    it('should throw if reply not found', async () => {
      forumReplyRepository.findOne.mockResolvedValue(null);

      await expect(service.removeReply('nonexistent')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findPosts', () => {
    it('should return paginated posts', async () => {
      forumPostRepository.createQueryBuilder.mockReturnValue({
        leftJoinAndSelect: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        skip: jest.fn().mockReturnThis(),
        take: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        addOrderBy: jest.fn().mockReturnThis(),
        getManyAndCount: jest.fn().mockResolvedValue([[mockPost], 1]),
      });

      const result = await service.findPosts('course-1', 1, 20);

      expect(result.data).toHaveLength(1);
      expect(result.total).toBe(1);
    });
  });
});
