import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, MoreThanOrEqual, Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Certificate } from '../../database/entities/certificate.entity';
import { Session } from '../../database/entities/session.entity';
import { Domain } from '../../database/entities/domain.entity';
import { QuizAttempt } from '../../database/entities/quiz-attempt.entity';
import { UserRole, EnrollmentStatus, UserStatus, CertificateStatus } from '../../utils/enums';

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

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Certificate)
    private certificateRepository: Repository<Certificate>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
    @InjectRepository(QuizAttempt)
    private quizAttemptRepository: Repository<QuizAttempt>,
  ) {}

  private isCompletedEnrollment(status?: EnrollmentStatus): boolean {
    return (
      status === EnrollmentStatus.COMPLETED ||
      status === EnrollmentStatus.GRADUATED
    );
  }

  /**
   * Get overall dashboard statistics
   */
  async getDashboardOverview(): Promise<DashboardOverviewDto> {
    // Count users by role
    const totalStudents = await this.userRepository.count({
      where: { role: UserRole.APPRENANT },
    });

    const totalProfessors = await this.userRepository.count({
      where: { role: In([UserRole.FORMATEUR, UserRole.RESPONSABLE_DOMAINE]) },
    });

    const totalAdmins = await this.userRepository.count({
      where: { role: UserRole.ADMIN },
    });

    const totalUsers = totalStudents + totalProfessors + totalAdmins;

    const activeStudents = await this.userRepository.count({
      where: {
        role: UserRole.APPRENANT,
        status: UserStatus.ACTIVE,
      },
    });

    const activeProfessors = await this.userRepository.count({
      where: {
        role: UserRole.FORMATEUR,
        status: UserStatus.ACTIVE,
      },
    });
    const activeDomainManagers = await this.userRepository.count({
      where: {
        role: UserRole.RESPONSABLE_DOMAINE,
        status: UserStatus.ACTIVE,
      },
    });

    // Count formations/domains
    const totalFormations = await this.domainRepository.count();

    // Count enrollments
    const totalEnrollments = await this.enrollmentRepository.count();

    // Enrollments this month
    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    const enrollmentsThisMonth = await this.enrollmentRepository.count({
      where: {
        enrollmentDate: MoreThanOrEqual(monthAgo),
      },
    });

    // Completed certificates
    const completedCertificates = await this.certificateRepository.count({
      where: { status: CertificateStatus.ISSUED },
    });

    // Upcoming sessions
    const now = new Date();
    const upcomingSessions = await this.sessionRepository.count({
      where: {
        startAt: MoreThanOrEqual(now),
      },
    });

    return {
      totalUsers,
      totalStudents,
      totalProfessors,
      activeStudents,
      activeProfessors: activeProfessors + activeDomainManagers,
      totalFormations,
      totalEnrollments,
      enrollmentsThisMonth: enrollmentsThisMonth || 0,
      completedCertificates,
      upcomingSessions,
    };
  }

  /**
   * Get statistics for all formations
   */
  async getFormationStats(): Promise<FormationStatsDto[]> {
    const domains = await this.domainRepository.find({
      relations: ['enrollments', 'certificates'],
    });

    const stats: FormationStatsDto[] = [];

    for (const domain of domains) {
      const enrollments = domain.enrollments || [];
      const certificates =
        domain.certificates?.filter(
          (certificate) => certificate.status === CertificateStatus.ISSUED,
        ) || [];

      // Calculate average progress
      let totalProgress = 0;
      let completedCount = 0;

      for (const enrollment of enrollments) {
        totalProgress += enrollment.progress || 0;
        if (this.isCompletedEnrollment(enrollment.status)) {
          completedCount++;
        }
      }

      const averageProgress = enrollments.length > 0
        ? Math.round(totalProgress / enrollments.length)
        : 0;

      const completionRate = enrollments.length > 0
        ? Math.round((completedCount / enrollments.length) * 100)
        : 0;

      // Enrollments this month
      const monthAgo = new Date();
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      const enrollmentsThisMonth = enrollments.filter(
        (e) => e.enrollmentDate >= monthAgo,
      ).length;

      stats.push({
        id: domain.id,
        name: domain.name,
        students: enrollments.length,
        averageProgress,
        completionRate,
        certificatesIssued: certificates.length,
        enrollmentsThisMonth,
      });
    }

    return stats;
  }

  /**
   * Get statistics for all  students
   */
  async getStudentStats(): Promise<StudentStatsDto[]> {
    const students = await this.userRepository.find({
      where: { role: UserRole.APPRENANT },
      relations: ['enrollments', 'certificates'],
    });

    const stats: StudentStatsDto[] = [];

    for (const student of students) {
      const enrollments = student.enrollments || [];
      const certificates =
        student.certificates?.filter(
          (certificate) => certificate.status === CertificateStatus.ISSUED,
        ) || [];
      let totalQuizScore = 0;
      const quizAttempts = await this.quizAttemptRepository.find({
        where: { user: { id: student.id } },
      });

      if (quizAttempts.length > 0) {
        totalQuizScore = Math.round(
          quizAttempts.reduce((sum, q) => sum + (q.score || 0), 0) /
            quizAttempts.length,
        );
      }

      // Calculate completion rate
      let completedCount = 0;
      for (const enrollment of enrollments) {
        if (this.isCompletedEnrollment(enrollment.status)) {
          completedCount++;
        }
      }

      const completionRate = enrollments.length > 0
        ? Math.round((completedCount / enrollments.length) * 100)
        : 0;

      stats.push({
        id: student.id,
        name: student.fullName,
        email: student.email,
        enrollmentsCount: enrollments.length,
        completionRate,
        certificatesCount: certificates.length,
        averageQuizScore: totalQuizScore,
        joinedDate: student.created_at.toISOString().split('T')[0],
        status:
          student.status === UserStatus.ACTIVE ? 'active' : 'inactive',
      });
    }

    return stats;
  }

  /**
   * Get statistics for sessions
   */
  async getSessionStats(): Promise<SessionStatsDto> {
    const now = new Date();
    const sessions = await this.sessionRepository.find();
    const totalSessions = sessions.length;
    const upcomingSessions = sessions.filter(
      (session) => session.startAt >= now,
    ).length;
    const pastSessions = totalSessions - upcomingSessions;
    const replayCount = sessions.filter(
      (session) => session.isRecorded && session.endAt < now,
    ).length;
    const liveCount = totalSessions - replayCount;
    const totalAttendees = sessions.reduce(
      (sum, session) => sum + (session.currentParticipants || 0),
      0,
    );

    return {
      totalSessions,
      upcomingSessions,
      pastSessions,
      liveCount,
      replayCount,
      totalAttendees,
    };
  }
}
