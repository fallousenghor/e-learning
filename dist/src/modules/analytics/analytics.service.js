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
exports.AnalyticsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const payment_entity_1 = require("../../database/entities/payment.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const domain_entity_1 = require("../../database/entities/domain.entity");
const course_entity_1 = require("../../database/entities/course.entity");
const progress_entity_1 = require("../../database/entities/progress.entity");
const submission_entity_1 = require("../../database/entities/submission.entity");
const certificate_entity_1 = require("../../database/entities/certificate.entity");
const quiz_entity_1 = require("../../database/entities/quiz.entity");
const forum_post_entity_1 = require("../../database/entities/forum-post.entity");
const enums_1 = require("../../utils/enums");
let AnalyticsService = class AnalyticsService {
    enrollmentRepository;
    paymentRepository;
    userRepository;
    domainRepository;
    courseRepository;
    progressRepository;
    submissionRepository;
    certificateRepository;
    quizRepository;
    forumRepository;
    constructor(enrollmentRepository, paymentRepository, userRepository, domainRepository, courseRepository, progressRepository, submissionRepository, certificateRepository, quizRepository, forumRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.domainRepository = domainRepository;
        this.courseRepository = courseRepository;
        this.progressRepository = progressRepository;
        this.submissionRepository = submissionRepository;
        this.certificateRepository = certificateRepository;
        this.quizRepository = quizRepository;
        this.forumRepository = forumRepository;
    }
    async getDashboardKPIs() {
        const [totalUsers, totalApprenants, totalFormateurs, totalDomains, totalCourses, totalEnrollments, totalRevenue, totalCertificates,] = await Promise.all([
            this.userRepository.count(),
            this.userRepository.count({ where: { role: enums_1.UserRole.APPRENANT } }),
            this.userRepository.count({ where: { role: enums_1.UserRole.FORMATEUR } }),
            this.domainRepository.count({ where: { status: enums_1.DomainStatus.ACTIVE } }),
            this.courseRepository.count(),
            this.enrollmentRepository.count(),
            this.paymentRepository.sum('amount', { status: enums_1.PaymentStatus.COMPLETED }),
            this.certificateRepository.count(),
        ]);
        const activeEnrollments = await this.enrollmentRepository.count({
            where: { status: enums_1.EnrollmentStatus.ACTIVE },
        });
        const completedEnrollments = await this.enrollmentRepository.count({
            where: { status: enums_1.EnrollmentStatus.COMPLETED },
        });
        const pendingSubmissions = await this.submissionRepository.count({
            where: { status: enums_1.SubmissionStatus.PENDING },
        });
        const completionRate = totalEnrollments > 0
            ? (completedEnrollments / totalEnrollments) * 100
            : 0;
        return {
            totalUsers,
            totalApprenants,
            totalFormateurs,
            totalDomains,
            totalCourses,
            totalEnrollments,
            activeEnrollments,
            completedEnrollments,
            completionRate: Math.round(completionRate * 100) / 100,
            totalRevenue: totalRevenue || 0,
            totalCertificates,
            pendingSubmissions,
        };
    }
    async getRevenueAnalytics(period = 'monthly') {
        const payments = await this.paymentRepository
            .createQueryBuilder('payment')
            .where('payment.status = :status', { status: enums_1.PaymentStatus.COMPLETED })
            .orderBy('payment.created_at', 'ASC')
            .getMany();
        const grouped = {};
        for (const p of payments) {
            const date = new Date(p.created_at);
            let key;
            if (period === 'daily') {
                key = date.toISOString().split('T')[0];
            }
            else if (period === 'weekly') {
                const weekStart = new Date(date);
                weekStart.setDate(date.getDate() - date.getDay());
                key = weekStart.toISOString().split('T')[0];
            }
            else {
                key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            }
            grouped[key] = (grouped[key] || 0) + Number(p.amount);
        }
        const data = Object.entries(grouped).map(([date, amount]) => ({
            date,
            amount,
        }));
        return {
            data,
            total: Object.values(grouped).reduce((a, b) => a + b, 0),
            average: data.length > 0
                ? Object.values(grouped).reduce((a, b) => a + b, 0) / data.length
                : 0,
        };
    }
    async getRevenueByDomain() {
        const result = await this.paymentRepository
            .createQueryBuilder('payment')
            .innerJoin('payment.enrollment', 'enrollment')
            .innerJoin('enrollment.domain', 'domain')
            .where('payment.status = :status', { status: enums_1.PaymentStatus.COMPLETED })
            .select('domain.name', 'domain')
            .addSelect('SUM(payment.amount)', 'total')
            .addSelect('COUNT(payment.id)', 'count')
            .groupBy('domain.id, domain.name')
            .orderBy('total', 'DESC')
            .getRawMany();
        return result;
    }
    async getUserGrowth(period = 'monthly') {
        const users = await this.userRepository
            .createQueryBuilder('user')
            .orderBy('user.created_at', 'ASC')
            .getMany();
        const grouped = {};
        for (const u of users) {
            const date = new Date(u.created_at);
            let key;
            if (period === 'daily') {
                key = date.toISOString().split('T')[0];
            }
            else if (period === 'weekly') {
                const weekStart = new Date(date);
                weekStart.setDate(date.getDate() - date.getDay());
                key = weekStart.toISOString().split('T')[0];
            }
            else {
                key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            }
            grouped[key] = (grouped[key] || 0) + 1;
        }
        const data = Object.entries(grouped).map(([date, count]) => ({
            date,
            count,
        }));
        return { data, total: users.length };
    }
    async getCourseCompletionRates() {
        const courses = await this.courseRepository
            .createQueryBuilder('course')
            .leftJoin('course.lessons', 'lesson')
            .leftJoin('lesson.progress', 'progress')
            .where('course.status = :status', { status: enums_1.CourseStatus.PUBLISHED })
            .select('course.id', 'courseId')
            .addSelect('course.title', 'title')
            .addSelect('COUNT(DISTINCT lesson.id)', 'totalLessons')
            .addSelect('COUNT(DISTINCT CASE WHEN progress.completed = true THEN progress.id END)', 'completedLessons')
            .groupBy('course.id, course.title')
            .getRawMany();
        return courses.map((c) => ({
            courseId: c.courseId,
            title: c.title,
            totalLessons: parseInt(c.totalLessons),
            completedLessons: parseInt(c.completedLessons),
            completionRate: parseInt(c.totalLessons) > 0
                ? Math.round((parseInt(c.completedLessons) / parseInt(c.totalLessons)) * 100)
                : 0,
        }));
    }
    async getQuizPerformance(domainId) {
        const query = this.quizRepository
            .createQueryBuilder('quiz')
            .leftJoin('quiz.lesson', 'lesson')
            .leftJoin('lesson.course', 'course');
        if (domainId) {
            query.where('course.domainId = :domainId', { domainId });
        }
        const quizzes = await query
            .select('quiz.id', 'quizId')
            .addSelect('quiz.title', 'title')
            .addSelect('quiz.passingScore', 'passingScore')
            .addSelect('COUNT(DISTINCT submission.id)', 'totalAttempts')
            .addSelect('AVG(submission.score)', 'avgScore')
            .leftJoin('lesson.submissions', 'submission')
            .groupBy('quiz.id, quiz.title, quiz.passingScore')
            .getRawMany();
        return quizzes.map((q) => ({
            quizId: q.quizId,
            title: q.title,
            passingScore: parseInt(q.passingScore),
            totalAttempts: parseInt(q.totalAttempts),
            avgScore: q.avgScore ? Math.round(parseFloat(q.avgScore) * 100) / 100 : 0,
        }));
    }
    async getStudentProgressByDomain(domainId) {
        const enrollments = await this.enrollmentRepository
            .createQueryBuilder('enrollment')
            .leftJoin('enrollment.user', 'user')
            .leftJoin('enrollment.domain', 'domain')
            .leftJoin('domain.courses', 'course')
            .leftJoin('course.lessons', 'lesson')
            .leftJoin('lesson.progress', 'progress', 'progress.userId = user.id')
            .where('domain.id = :domainId', { domainId })
            .select('user.id', 'userId')
            .addSelect('user.firstName', 'firstName')
            .addSelect('user.lastName', 'lastName')
            .addSelect('enrollment.progress', 'progress')
            .addSelect('COUNT(DISTINCT lesson.id)', 'totalLessons')
            .addSelect('COUNT(DISTINCT CASE WHEN progress.completed = true THEN progress.id END)', 'completedLessons')
            .groupBy('user.id, enrollment.id')
            .getRawMany();
        return enrollments.map((e) => ({
            userId: e.userId,
            firstName: e.firstName,
            lastName: e.lastName,
            progress: parseInt(e.progress),
            totalLessons: parseInt(e.totalLessons),
            completedLessons: parseInt(e.completedLessons),
        }));
    }
    async getFormateurStats(formateurId) {
        const courses = await this.courseRepository.find({
            where: { formateur: { id: formateurId } },
            relations: ['domain', 'lessons'],
        });
        const courseIds = courses.map((c) => c.id);
        let totalStudents = 0;
        let totalSubmissions = 0;
        let pendingSubmissions = 0;
        if (courseIds.length > 0) {
            const enrollments = await this.enrollmentRepository
                .createQueryBuilder('enrollment')
                .innerJoin('enrollment.domain', 'domain')
                .innerJoin('domain.courses', 'course')
                .where('course.formateurId = :formateurId', { formateurId })
                .getMany();
            totalStudents = enrollments.length;
            const submissions = await this.submissionRepository
                .createQueryBuilder('submission')
                .innerJoin('submission.lesson', 'lesson')
                .where('lesson.courseId IN (:...courseIds)', { courseIds })
                .getMany();
            totalSubmissions = submissions.length;
            pendingSubmissions = submissions.filter((s) => s.status === 'PENDING').length;
        }
        return {
            totalCourses: courses.length,
            totalLessons: courses.reduce((acc, c) => acc + c.lessons.length, 0),
            totalStudents,
            totalSubmissions,
            pendingSubmissions,
            courses: courses.map((c) => ({
                id: c.id,
                title: c.title,
                domain: c.domain.name,
                lessonsCount: c.lessons.length,
            })),
        };
    }
    async getForumActivity() {
        const recentPosts = await this.forumRepository
            .createQueryBuilder('post')
            .leftJoinAndSelect('post.user', 'user')
            .orderBy('post.created_at', 'DESC')
            .take(10)
            .getMany();
        const totalPosts = await this.forumRepository.count();
        return { totalPosts, recentPosts };
    }
};
exports.AnalyticsService = AnalyticsService;
exports.AnalyticsService = AnalyticsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(1, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(domain_entity_1.Domain)),
    __param(4, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __param(5, (0, typeorm_1.InjectRepository)(progress_entity_1.Progress)),
    __param(6, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __param(7, (0, typeorm_1.InjectRepository)(certificate_entity_1.Certificate)),
    __param(8, (0, typeorm_1.InjectRepository)(quiz_entity_1.Quiz)),
    __param(9, (0, typeorm_1.InjectRepository)(forum_post_entity_1.ForumPost)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AnalyticsService);
//# sourceMappingURL=analytics.service.js.map