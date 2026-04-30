export declare class UserResponseDto {
    id: string;
    role: 'admin' | 'professor' | 'student';
    name: string;
    email: string;
    avatar: string;
    subject?: string;
    formations?: string[];
    status?: 'active' | 'inactive';
    joined?: string;
}
