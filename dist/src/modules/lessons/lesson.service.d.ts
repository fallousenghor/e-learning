import { Repository } from 'typeorm';
import { Lesson } from '../../database/entities/lesson.entity';
import { Course } from '../../database/entities/course.entity';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { UserRole } from '../../utils/enums';
interface AuthenticatedUser {
    id: string;
    role: UserRole;
}
export declare class LessonService {
    private lessonRepository;
    private courseRepository;
    constructor(lessonRepository: Repository<Lesson>, courseRepository: Repository<Course>);
    create(dto: CreateLessonDto, user: AuthenticatedUser): Promise<Lesson>;
    findByCourseId(courseId: string, includeDrafts?: boolean): Promise<Lesson[]>;
    findOne(id: string): Promise<Lesson>;
    update(id: string, dto: UpdateLessonDto, user: AuthenticatedUser): Promise<Lesson>;
    remove(id: string, user: AuthenticatedUser): Promise<void>;
    markAsViewed(id: string): Promise<void>;
    private assertCanManageLesson;
    private assertCanManageCourse;
}
export {};
