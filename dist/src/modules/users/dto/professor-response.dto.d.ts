export declare class ProfessorResponseDto {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    speciality: string;
    formations: string[];
    students: number;
    status: string;
    joined: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    bio?: string;
    academicLevel?: string;
    professionalSector?: string;
    domains?: Array<{
        id: string;
        name: string;
        slug: string;
    }>;
    courses?: Array<{
        id: string;
        title: string;
        domain: {
            id: string;
            name: string;
        };
    }>;
}
