import { ProgressService } from './progress.service';
export declare class ProgressController {
    private readonly progressService;
    constructor(progressService: ProgressService);
    trackView(lessonId: string, userId: string): Promise<import("../../database/entities").Progress>;
    markComplete(lessonId: string, userId: string): Promise<import("../../database/entities").Progress>;
    getUserProgress(userId: string): Promise<{
        overall: number;
        byCourse: any[];
    }>;
}
