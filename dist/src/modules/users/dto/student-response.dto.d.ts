export declare class StudentResponseDto {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    formations: string[];
    progress: Record<string, number>;
    status: string;
    joined: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    city?: string;
    country?: string;
    totalProgress?: number;
    activeEnrollments?: number;
    certificatesCount?: number;
}
