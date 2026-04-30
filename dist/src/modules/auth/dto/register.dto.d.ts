import { UserRole, AcademicLevel, ProfessionalSector } from '../../../utils/enums';
export declare class RegisterDto {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    role: UserRole;
    academicLevel?: AcademicLevel;
    professionalSector?: ProfessionalSector;
    address?: string;
    city?: string;
}
