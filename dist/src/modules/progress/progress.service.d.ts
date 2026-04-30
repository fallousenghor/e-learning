import { Repository } from 'typeorm';
import { Progress } from '../../database/entities/progress.entity';
export declare class ProgressService {
    private progressRepository;
    constructor(progressRepository: Repository<Progress>);
    trackProgress(userId: string, lessonId: string): Promise<Progress>;
    markComplete(userId: string, lessonId: string): Promise<Progress>;
    getUserProgress(userId: string): Promise<{
        overall: number;
        byCourse: any[];
    }>;
    updateWatchTime(userId: string, lessonId: string, minutes: number): Promise<void>;
}
