import { Repository } from 'typeorm';
import { Submission } from '../../database/entities/submission.entity';
export declare class SubmissionService {
    private submissionRepository;
    constructor(submissionRepository: Repository<Submission>);
    create(userId: string, lessonId: string, fileUrl: string): Promise<Submission>;
    findByUser(userId: string): Promise<Submission[]>;
    findByCourse(courseId: string): Promise<Submission[]>;
    grade(submissionId: string, score: number, feedback: string, gradedById: string): Promise<Submission>;
    findOne(id: string): Promise<Submission>;
    remove(id: string): Promise<void>;
}
