"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../database/entities/user.entity");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const certificate_entity_1 = require("../../database/entities/certificate.entity");
const session_entity_1 = require("../../database/entities/session.entity");
const domain_entity_1 = require("../../database/entities/domain.entity");
const quiz_attempt_entity_1 = require("../../database/entities/quiz-attempt.entity");
const enums_1 = require("../../utils/enums");
let ReportsService = class ReportsService {
    userRepository;
    enrollmentRepository;
    certificateRepository;
    sessionRepository;
    domainRepository;
    quizAttemptRepository;
    constructor(userRepository, enrollmentRepository, certificateRepository, sessionRepository, domainRepository, quizAttemptRepository) {
        this.userRepository = userRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.certificateRepository = certificateRepository;
        this.sessionRepository = sessionRepository;
        this.domainRepository = domainRepository;
        this.quizAttemptRepository = quizAttemptRepository;
    }
    isCompletedEnrollment(status) {
        return (status === enums_1.EnrollmentStatus.COMPLETED ||
            status === enums_1.EnrollmentStatus.GRADUATED);
    }
    async getDashboardOverview() {
        const totalStudents = await this.userRepository.count({
            where: { role: enums_1.UserRole.APPRENANT },
        });
        const totalProfessors = await this.userRepository.count({
            where: { role: (0, typeorm_2.In)([enums_1.UserRole.FORMATEUR, enums_1.UserRole.RESPONSABLE_DOMAINE]) },
        });
        const totalAdmins = await this.userRepository.count({
            where: { role: enums_1.UserRole.ADMIN },
        });
        const totalUsers = totalStudents + totalProfessors + totalAdmins;
        const activeStudents = await this.userRepository.count({
            where: {
                role: enums_1.UserRole.APPRENANT,
                status: enums_1.UserStatus.ACTIVE,
            },
        });
        const activeProfessors = await this.userRepository.count({
            where: {
                role: enums_1.UserRole.FORMATEUR,
                status: enums_1.UserStatus.ACTIVE,
            },
        });
        const activeDomainManagers = await this.userRepository.count({
            where: {
                role: enums_1.UserRole.RESPONSABLE_DOMAINE,
                status: enums_1.UserStatus.ACTIVE,
            },
        });
        const totalFormations = await this.domainRepository.count();
        const totalEnrollments = await this.enrollmentRepository.count();
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        const enrollmentsThisMonth = await this.enrollmentRepository.count({
            where: {
                enrollmentDate: (0, typeorm_2.MoreThanOrEqual)(monthAgo),
            },
        });
        const completedCertificates = await this.certificateRepository.count({
            where: { status: enums_1.CertificateStatus.ISSUED },
        });
        const now = new Date();
        const upcomingSessions = await this.sessionRepository.count({
            where: {
                startAt: (0, typeorm_2.MoreThanOrEqual)(now),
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
    async getFormationStats() {
        const domains = await this.domainRepository.find({
            relations: ['enrollments', 'certificates'],
        });
        const stats = [];
        for (const domain of domains) {
            const enrollments = domain.enrollments || [];
            const certificates = domain.certificates?.filter((certificate) => certificate.status === enums_1.CertificateStatus.ISSUED) || [];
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
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            const enrollmentsThisMonth = enrollments.filter((e) => e.enrollmentDate >= monthAgo).length;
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
    async getStudentStats() {
        const students = await this.userRepository.find({
            where: { role: enums_1.UserRole.APPRENANT },
            relations: ['enrollments', 'certificates'],
        });
        const stats = [];
        for (const student of students) {
            const enrollments = student.enrollments || [];
            const certificates = student.certificates?.filter((certificate) => certificate.status === enums_1.CertificateStatus.ISSUED) || [];
            let totalQuizScore = 0;
            const quizAttempts = await this.quizAttemptRepository.find({
                where: { user: { id: student.id } },
            });
            if (quizAttempts.length > 0) {
                totalQuizScore = Math.round(quizAttempts.reduce((sum, q) => sum + (q.score || 0), 0) /
                    quizAttempts.length);
            }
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
                status: student.status === enums_1.UserStatus.ACTIVE ? 'active' : 'inactive',
            });
        }
        return stats;
    }
    async getSessionStats() {
        const now = new Date();
        const sessions = await this.sessionRepository.find();
        const totalSessions = sessions.length;
        const upcomingSessions = sessions.filter((session) => session.startAt >= now).length;
        const pastSessions = totalSessions - upcomingSessions;
        const replayCount = sessions.filter((session) => session.isRecorded && session.endAt < now).length;
        const liveCount = totalSessions - replayCount;
        const totalAttendees = sessions.reduce((sum, session) => sum + (session.currentParticipants || 0), 0);
        return {
            totalSessions,
            upcomingSessions,
            pastSessions,
            liveCount,
            replayCount,
            totalAttendees,
        };
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(2, (0, typeorm_1.InjectRepository)(certificate_entity_1.Certificate)),
    __param(3, (0, typeorm_1.InjectRepository)(session_entity_1.Session)),
    __param(4, (0, typeorm_1.InjectRepository)(domain_entity_1.Domain)),
    __param(5, (0, typeorm_1.InjectRepository)(quiz_attempt_entity_1.QuizAttempt)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], ReportsService);
//# sourceMappingURL=reports.service.js.map