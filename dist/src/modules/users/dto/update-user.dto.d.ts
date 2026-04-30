import { UserRole, UserStatus, AcademicLevel, ProfessionalSector, LearningMode } from '../../../utils/enums';
export declare class UpdateUserDto {
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatarUrl?: string;
    role?: UserRole;
    status?: UserStatus;
    bio?: string;
    address?: string;
    city?: string;
    country?: string;
    emergencyContact?: string;
    academicLevel?: AcademicLevel;
    professionalSector?: ProfessionalSector;
    learningMode?: LearningMode;
    newPassword?: string;
}
