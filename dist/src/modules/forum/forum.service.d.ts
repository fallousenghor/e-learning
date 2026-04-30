import { Repository } from 'typeorm';
import { ForumPost } from '../../database/entities/forum-post.entity';
import { ForumReply } from '../../database/entities/forum-reply.entity';
import { CreateForumPostDto, CreateForumReplyDto } from './dto/forum.dto';
export declare class ForumService {
    private forumPostRepository;
    private forumReplyRepository;
    constructor(forumPostRepository: Repository<ForumPost>, forumReplyRepository: Repository<ForumReply>);
    createPost(dto: CreateForumPostDto, userId: string): Promise<ForumPost>;
    findPosts(courseId?: string, page?: number, limit?: number): Promise<{
        data: ForumPost[];
        total: number;
    }>;
    findPostById(id: string): Promise<ForumPost>;
    addReply(postId: string, dto: CreateForumReplyDto, userId: string): Promise<ForumReply>;
    upvoteReply(replyId: string): Promise<void>;
    markAsSolution(replyId: string): Promise<void>;
    removePost(id: string): Promise<void>;
    updatePost(id: string, dto: {
        title?: string;
        content?: string;
    }, userId: string): Promise<ForumPost>;
    removeReply(id: string): Promise<void>;
    updateReply(id: string, dto: {
        content?: string;
    }, userId: string): Promise<ForumReply>;
}
