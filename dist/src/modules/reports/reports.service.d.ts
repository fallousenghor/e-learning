import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Certificate } from '../../database/entities/certificate.entity';
import { Session } from '../../database/entities/session.entity';
import { Domain } from '../../database/entities/domain.entity';
import { QuizAttempt } from '../../database/entities/quiz-attempt.entity';
export interface DashboardOverviewDto {
    totalUsers: number;
    totalStudents: number;
    totalProfessors: number;
    activeStudents: number;
    activeProfessors: number;
    totalFormations: number;
    totalEnrollments: number;
    enrollmentsThisMonth: number;
    completedCertificates: number;
    upcomingSessions: number;
}
export interface FormationStatsDto {
    id: string;
    name: string;
    students: number;
    averageProgress: number;
    completionRate: number;
    certificatesIssued: number;
    enrollmentsThisMonth: number;
}
export interface StudentStatsDto {
    id: string;
    name: string;
    email: string;
    enrollmentsCount: number;
    completionRate: number;
    certificatesCount: number;
    averageQuizScore: number;
    joinedDate: string;
    status: string;
}
export interface SessionStatsDto {
    totalSessions: number;
    upcomingSessions: number;
    pastSessions: number;
    liveCount: number;
    replayCount: number;
    totalAttendees: number;
}
export declare class ReportsService {
    private userRepository;
    private enrollmentRepository;
    private certificateRepository;
    private sessionRepository;
    private domainRepository;
    private quizAttemptRepository;
    constructor(userRepository: Repository<User>, enrollmentRepository: Repository<Enrollment>, certificateRepository: Repository<Certificate>, sessionRepository: Repository<Session>, domainRepository: Repository<Domain>, quizAttemptRepository: Repository<QuizAttempt>);
    private isCompletedEnrollment;
    getDashboardOverview(): Promise<DashboardOverviewDto>;
    getFormationStats(): Promise<FormationStatsDto[]>;
    getStudentStats(): Promise<StudentStatsDto[]>;
    getSessionStats(): Promise<SessionStatsDto>;
}
