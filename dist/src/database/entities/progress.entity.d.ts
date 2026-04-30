import { BaseEntityClass } from './base.entity';
import { User } from './user.entity';
import { Lesson } from './lesson.entity';
export declare class Progress extends BaseEntityClass {
    completed: boolean;
    completedAt: Date;
    views: number;
    watchTimeMinutes: number;
    lastPositionSeconds: number;
    user: User;
    lesson: Lesson;
}
