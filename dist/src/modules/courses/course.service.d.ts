import { Repository } from 'typeorm';
import { Course } from '../../database/entities/course.entity';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { UserRole } from '../../utils/enums';
interface AuthenticatedUser {
    id: string;
    role: UserRole;
}
export declare class CourseService {
    private courseRepository;
    constructor(courseRepository: Repository<Course>);
    create(dto: CreateCourseDto, user: AuthenticatedUser): Promise<Course>;
    findByDomainId(domainId: string, page?: number, limit?: number): Promise<{
        data: Course[];
        total: number;
    }>;
    findOne(id: string): Promise<Course>;
    update(id: string, dto: UpdateCourseDto, user: AuthenticatedUser): Promise<Course>;
    remove(id: string, user: AuthenticatedUser): Promise<void>;
    private assertCanManageCourse;
}
export {};
