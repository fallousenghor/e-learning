import { ForumService } from './forum.service';
import { CreateForumPostDto, CreateForumReplyDto } from './dto/forum.dto';
export declare class ForumController {
    private readonly forumService;
    constructor(forumService: ForumService);
    createPost(dto: CreateForumPostDto, userId: string): Promise<import("../../database/entities").ForumPost>;
    findPosts(courseId?: string, page?: number, limit?: number): Promise<{
        data: import("../../database/entities").ForumPost[];
        total: number;
    }>;
    findPost(id: string): Promise<import("../../database/entities").ForumPost>;
    addReply(postId: string, dto: CreateForumReplyDto, userId: string): Promise<import("../../database/entities").ForumReply>;
    upvoteReply(replyId: string): Promise<void>;
    markAsSolution(replyId: string): Promise<void>;
    removePost(id: string): Promise<void>;
    updatePost(id: string, dto: {
        title?: string;
        content?: string;
    }, userId: string): Promise<import("../../database/entities").ForumPost>;
    removeReply(id: string): Promise<void>;
    updateReply(id: string, dto: {
        content?: string;
    }, userId: string): Promise<import("../../database/entities").ForumReply>;
}
