export declare class ModuleItemDto {
    id: string;
    title: string;
    lessons: number;
    completed: boolean;
    duration: string;
    locked: boolean;
}
export declare class FormationResponseDto {
    id: string;
    title: string;
    category?: string;
    professor: string;
    professorId?: string;
    students: number;
    duration: string;
    progress: number;
    status: string;
    color?: string;
    description: string;
    trainerIds?: string[];
    modules: ModuleItemDto[];
}
