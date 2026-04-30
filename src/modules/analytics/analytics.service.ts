import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Payment } from '../../database/entities/payment.entity';
import { User } from '../../database/entities/user.entity';
import { Domain } from '../../database/entities/domain.entity';
import { Course } from '../../database/entities/course.entity';
import { Lesson } from '../../database/entities/lesson.entity';
import { Progress } from '../../database/entities/progress.entity';
import { Submission } from '../../database/entities/submission.entity';
import { Certificate } from '../../database/entities/certificate.entity';
import { Quiz } from '../../database/entities/quiz.entity';
import { ForumPost } from '../../database/entities/forum-post.entity';
import {
  EnrollmentStatus,
  PaymentStatus,
  UserRole,
  SubmissionStatus,
  CourseStatus,
  DomainStatus,
} from '../../utils/enums';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
    @InjectRepository(Progress)
    private progressRepository: Repository<Progress>,
    @InjectRepository(Submission)
    private submissionRepository: Repository<Submission>,
    @InjectRepository(Certificate)
    private certificateRepository: Repository<Certificate>,
    @InjectRepository(Quiz)
    private quizRepository: Repository<Quiz>,
    @InjectRepository(ForumPost)
    private forumRepository: Repository<ForumPost>,
  ) {}

  // Admin Dashboard KPIs
  async getDashboardKPIs(): Promise<any> {
    const [
      totalUsers,
      totalApprenants,
      totalFormateurs,
      totalDomains,
      totalCourses,
      totalEnrollments,
      totalRevenue,
      totalCertificates,
    ] = await Promise.all([
      this.userRepository.count(),
      this.userRepository.count({ where: { role: UserRole.APPRENANT } }),
      this.userRepository.count({ where: { role: UserRole.FORMATEUR } }),
      this.domainRepository.count({ where: { status: DomainStatus.ACTIVE } }),
      this.courseRepository.count(),
      this.enrollmentRepository.count(),
      this.paymentRepository.sum('amount', { status: PaymentStatus.COMPLETED }),
      this.certificateRepository.count(),
    ]);

    const activeEnrollments = await this.enrollmentRepository.count({
      where: { status: EnrollmentStatus.ACTIVE },
    });
    const completedEnrollments = await this.enrollmentRepository.count({
      where: { status: EnrollmentStatus.COMPLETED },
    });
    const pendingSubmissions = await this.submissionRepository.count({
      where: { status: SubmissionStatus.PENDING },
    });

    const completionRate =
      totalEnrollments > 0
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

  // Revenue analytics
  async getRevenueAnalytics(
    period: 'daily' | 'weekly' | 'monthly' = 'monthly',
  ): Promise<any> {
    const payments = await this.paymentRepository
      .createQueryBuilder('payment')
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .orderBy('payment.created_at', 'ASC')
      .getMany();

    // Group by period
    const grouped: Record<string, number> = {};
    for (const p of payments) {
      const date = new Date(p.created_at);
      let key: string;
      if (period === 'daily') {
        key = date.toISOString().split('T')[0];
      } else if (period === 'weekly') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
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
      average:
        data.length > 0
          ? Object.values(grouped).reduce((a, b) => a + b, 0) / data.length
          : 0,
    };
  }

  // Revenue by domain
  async getRevenueByDomain(): Promise<any> {
    const result = await this.paymentRepository
      .createQueryBuilder('payment')
      .innerJoin('payment.enrollment', 'enrollment')
      .innerJoin('enrollment.domain', 'domain')
      .where('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .select('domain.name', 'domain')
      .addSelect('SUM(payment.amount)', 'total')
      .addSelect('COUNT(payment.id)', 'count')
      .groupBy('domain.id, domain.name')
      .orderBy('total', 'DESC')
      .getRawMany();

    return result;
  }

  // User growth
  async getUserGrowth(
    period: 'daily' | 'weekly' | 'monthly' = 'monthly',
  ): Promise<any> {
    const users = await this.userRepository
      .createQueryBuilder('user')
      .orderBy('user.created_at', 'ASC')
      .getMany();

    const grouped: Record<string, number> = {};
    for (const u of users) {
      const date = new Date(u.created_at);
      let key: string;
      if (period === 'daily') {
        key = date.toISOString().split('T')[0];
      } else if (period === 'weekly') {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
      } else {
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

  // Course completion rates
  async getCourseCompletionRates(): Promise<any> {
    const courses = await this.courseRepository
      .createQueryBuilder('course')
      .leftJoin('course.lessons', 'lesson')
      .leftJoin('lesson.progress', 'progress')
      .where('course.status = :status', { status: CourseStatus.PUBLISHED })
      .select('course.id', 'courseId')
      .addSelect('course.title', 'title')
      .addSelect('COUNT(DISTINCT lesson.id)', 'totalLessons')
      .addSelect(
        'COUNT(DISTINCT CASE WHEN progress.completed = true THEN progress.id END)',
        'completedLessons',
      )
      .groupBy('course.id, course.title')
      .getRawMany();

    return courses.map((c) => ({
      courseId: c.courseId,
      title: c.title,
      totalLessons: parseInt(c.totalLessons),
      completedLessons: parseInt(c.completedLessons),
      completionRate:
        parseInt(c.totalLessons) > 0
          ? Math.round(
              (parseInt(c.completedLessons) / parseInt(c.totalLessons)) * 100,
            )
          : 0,
    }));
  }

  // Quiz performance
  async getQuizPerformance(domainId?: string): Promise<any> {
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

  // Student progress by domain
  async getStudentProgressByDomain(domainId: string): Promise<any> {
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
      .addSelect(
        'COUNT(DISTINCT CASE WHEN progress.completed = true THEN progress.id END)',
        'completedLessons',
      )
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

  // Formateur stats
  async getFormateurStats(formateurId: string): Promise<any> {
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
      pendingSubmissions = submissions.filter(
        (s) => s.status === 'PENDING',
      ).length;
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

  // Forum activity
  async getForumActivity(): Promise<any> {
    const recentPosts = await this.forumRepository
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.user', 'user')
      .orderBy('post.created_at', 'DESC')
      .take(10)
      .getMany();

    const totalPosts = await this.forumRepository.count();

    return { totalPosts, recentPosts };
  }
}
