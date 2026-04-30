import { SubmissionService } from './submission.service';
export declare class SubmissionController {
    private readonly submissionService;
    constructor(submissionService: SubmissionService);
    create(body: {
        lessonId: string;
        fileUrl: string;
    }, userId: string): Promise<import("../../database/entities").Submission>;
    findByUser(userId: string): Promise<import("../../database/entities").Submission[]>;
    findOne(id: string): Promise<import("../../database/entities").Submission>;
    findByCourse(courseId: string): Promise<import("../../database/entities").Submission[]>;
    grade(id: string, body: {
        score: number;
        feedback: string;
    }, gradedById: string): Promise<import("../../database/entities").Submission>;
    remove(id: string): Promise<void>;
}
