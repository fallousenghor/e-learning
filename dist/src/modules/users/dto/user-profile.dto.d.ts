export declare class UserProfileDto {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
    role: string;
    status: string;
    bio?: string;
    phone?: string;
    address?: string;
    city?: string;
    country?: string;
    academicLevel?: string;
    professionalSector?: string;
    learningMode: string;
    fullName: string;
    enrollments?: Array<{
        id: string;
        enrollmentType: string;
        learningMode: string;
        enrollmentDate: string;
        startDate?: string;
        endDate?: string;
        status: string;
        progress: number;
        paymentStatus: string;
        domain: {
            id: string;
            name: string;
            slug: string;
        };
    }>;
    certificates?: Array<{
        id: string;
        certificateNumber: string;
        type: string;
        certificateUrl?: string;
        issuedAt: string;
        status: string;
        finalScore?: number;
        domain: {
            id: string;
            name: string;
        };
    }>;
    domains?: Array<{
        id: string;
        name: string;
        slug: string;
        currentStudents: number;
    }>;
    createdAt: string;
    updatedAt: string;
}
