import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Domain } from '../../database/entities/domain.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserProfileDto } from './dto/user-profile.dto';
import { StudentResponseDto } from './dto/student-response.dto';
import { ProfessorResponseDto } from './dto/professor-response.dto';
import { UserRole, UserStatus } from '../../utils/enums';
import { UserResponseDto } from './dto/user-response.dto';
export declare class UserService {
    private userRepository;
    private domainRepository;
    private enrollmentRepository;
    constructor(userRepository: Repository<User>, domainRepository: Repository<Domain>, enrollmentRepository: Repository<Enrollment>);
    findById(id: string): Promise<User | null>;
    getProfileById(targetUserId: string, requestingUserId: string, requestingUserRole: UserRole): Promise<Partial<User>>;
    findByEmail(email: string): Promise<User | null>;
    findAll(page?: number, limit?: number, search?: string): Promise<{
        data: UserResponseDto[];
        total: number;
    }>;
    create(userData: Partial<User>): Promise<Partial<User>>;
    bulkImport(usersData: Partial<User>[]): Promise<{
        created: number;
        errors: string[];
    }>;
    update(id: string, dto: UpdateUserDto, requestingUserId?: string, requestingUserRole?: UserRole): Promise<Partial<User>>;
    updateStatus(id: string, status: UserStatus): Promise<Partial<User>>;
    remove(id: string): Promise<void>;
    count(): Promise<number>;
    getFullProfile(userId: string): Promise<UserProfileDto>;
    getAllStudents(): Promise<StudentResponseDto[]>;
    getAllProfessors(): Promise<ProfessorResponseDto[]>;
    getProfessorById(id: string): Promise<ProfessorResponseDto | null>;
    getStudentById(id: string): Promise<StudentResponseDto | null>;
    private mapToFrontendUser;
    private normalizeProfessionalSector;
}
