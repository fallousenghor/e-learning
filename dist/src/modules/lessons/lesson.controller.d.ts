import { LessonService } from './lesson.service';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { UserRole } from '../../utils/enums';
export declare class LessonController {
    private readonly lessonService;
    constructor(lessonService: LessonService);
    findByCourseId(courseId: string): Promise<import("../../database/entities").Lesson[]>;
    findByCourseIdForProfessor(courseId: string): Promise<import("../../database/entities").Lesson[]>;
    findOne(id: string): Promise<import("../../database/entities").Lesson>;
    create(dto: CreateLessonDto, user: {
        id: string;
        role: UserRole;
    }): Promise<import("../../database/entities").Lesson>;
    update(id: string, dto: UpdateLessonDto, user: {
        id: string;
        role: UserRole;
    }): Promise<import("../../database/entities").Lesson>;
    remove(id: string, user: {
        id: string;
        role: UserRole;
    }): Promise<void>;
}
