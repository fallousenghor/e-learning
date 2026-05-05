import { UserRole, UserStatus } from "../../utils/enums";
export declare class EnumMapper {
    static mapUserRole(backendRole: UserRole | string): 'admin' | 'professor' | 'student';
    static mapUserStatus(backendStatus: UserStatus | string): 'active' | 'inactive';
    static generateAvatar(firstName?: string, lastName?: string): string;
    static formatFullName(firstName?: string, lastName?: string): string;
    static formatDate(date: Date | string | null | undefined): string;
    static generateColorFromId(id: string): string;
}
