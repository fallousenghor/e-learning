import { BaseEntityClass } from './base.entity';
import { CourseStatus } from '../../utils/enums';
import { Domain } from './domain.entity';
import { User } from './user.entity';
import { Lesson } from './lesson.entity';
import { ForumPost } from './forum-post.entity';
export declare class Course extends BaseEntityClass {
    title: string;
    description: string;
    orderIndex: number;
    durationHours: number;
    status: CourseStatus;
    domain: Domain;
    formateur: User;
    lessons: Lesson[];
    forumPosts: ForumPost[];
}
