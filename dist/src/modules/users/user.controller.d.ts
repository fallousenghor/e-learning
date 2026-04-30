import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { StudentResponseDto, ProfessorResponseDto } from './dto/index';
import { UserRole, UserStatus } from '../../utils/enums';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    findOne(id: string, requestingUserId: string, requestingUserRole: UserRole): Promise<Partial<import("../../database/entities").User>>;
    update(id: string, dto: UpdateUserDto, requestingUserId: string, requestingUserRole: UserRole): Promise<Partial<import("../../database/entities").User>>;
    getAllStudents(): Promise<StudentResponseDto[]>;
    getStudentById(id: string): Promise<StudentResponseDto>;
    getAllProfessors(): Promise<ProfessorResponseDto[]>;
    getProfessorById(id: string): Promise<ProfessorResponseDto>;
    findAll(page?: number, limit?: number, search?: string): Promise<{
        data: import("./dto/user-response.dto").UserResponseDto[];
        total: number;
    }>;
    create(dto: Partial<any>): Promise<Partial<import("../../database/entities").User>>;
    bulkImport(body: {
        users: Partial<any>[];
    }): Promise<{
        created: number;
        errors: string[];
    }>;
    remove(id: string): Promise<void>;
    updateStatus(id: string, body: {
        status: UserStatus;
    }): Promise<Partial<import("../../database/entities").User>>;
}
