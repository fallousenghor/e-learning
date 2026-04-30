import { BaseEntityClass } from './base.entity';
import { ForumPost } from './forum-post.entity';
import { User } from './user.entity';
export declare class ForumReply extends BaseEntityClass {
    content: string;
    isSolution: boolean;
    upvotes: number;
    post: ForumPost;
    user: User;
}
