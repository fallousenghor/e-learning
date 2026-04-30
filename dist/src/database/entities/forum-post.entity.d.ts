import { BaseEntityClass } from './base.entity';
import { Course } from './course.entity';
import { User } from './user.entity';
import { ForumReply } from './forum-reply.entity';
export declare class ForumPost extends BaseEntityClass {
    title: string;
    content: string;
    isPinned: boolean;
    views: number;
    course: Course;
    user: User;
    replies: ForumReply[];
}
