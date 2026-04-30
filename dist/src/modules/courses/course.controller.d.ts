import { CourseService } from './course.service';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { UserRole } from '../../utils/enums';
export declare class CourseController {
    private readonly courseService;
    constructor(courseService: CourseService);
    findByDomainId(domainId: string, page?: number, limit?: number): Promise<{
        data: import("../../database/entities").Course[];
        total: number;
    }>;
    findOne(id: string): Promise<import("../../database/entities").Course>;
    create(dto: CreateCourseDto, user: {
        id: string;
        role: UserRole;
    }): Promise<import("../../database/entities").Course>;
    update(id: string, dto: UpdateCourseDto, user: {
        id: string;
        role: UserRole;
    }): Promise<import("../../database/entities").Course>;
    remove(id: string, user: {
        id: string;
        role: UserRole;
    }): Promise<void>;
}
