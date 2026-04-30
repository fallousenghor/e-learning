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
var TasksService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TasksService = void 0;
const common_1 = require("@nestjs/common");
const schedule_1 = require("@nestjs/schedule");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const payment_entity_1 = require("../../database/entities/payment.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const submission_entity_1 = require("../../database/entities/submission.entity");
const enums_1 = require("../../utils/enums");
const notification_service_1 = require("../notifications/notification.service");
const email_service_1 = require("../email/email.service");
let TasksService = TasksService_1 = class TasksService {
    enrollmentRepository;
    paymentRepository;
    userRepository;
    submissionRepository;
    notificationService;
    emailService;
    logger = new common_1.Logger(TasksService_1.name);
    constructor(enrollmentRepository, paymentRepository, userRepository, submissionRepository, notificationService, emailService) {
        this.enrollmentRepository = enrollmentRepository;
        this.paymentRepository = paymentRepository;
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }
    async checkOverdueSubmissions() {
        const now = new Date();
        const overdue = await this.submissionRepository
            .createQueryBuilder('s')
            .innerJoinAndSelect('s.lesson', 'lesson')
            .innerJoinAndSelect('s.user', 'user')
            .where('s.status = :status', { status: enums_1.SubmissionStatus.PENDING })
            .andWhere('lesson.deadline < :now', { now })
            .getMany();
        for (const submission of overdue) {
            submission.status = enums_1.SubmissionStatus.LATE;
            await this.submissionRepository.save(submission);
            await this.notificationService.create({
                userId: submission.user.id,
                title: 'Devoir en retard',
                message: `Votre devoir "${submission.lesson.title}" a dépassé la date limite.`,
                type: enums_1.NotificationType.DEADLINE_REMINDER,
                link: `/courses/${submission.lesson.course?.id}/lessons/${submission.lesson.id}`,
            });
        }
        if (overdue.length > 0) {
            this.logger.log(`Marqué ${overdue.length} soumissions comme en retard`);
        }
    }
    async sendPaymentReminders() {
        const pendingPayments = await this.paymentRepository.find({
            where: { status: enums_1.PaymentStatus.PENDING },
            relations: ['user', 'enrollment', 'enrollment.domain'],
        });
        for (const payment of pendingPayments) {
            const daysSince = Math.floor((Date.now() - payment.created_at.getTime()) / (1000 * 60 * 60 * 24));
            if (daysSince > 3) {
                await this.notificationService.create({
                    userId: payment.user.id,
                    title: 'Rappel de paiement',
                    message: `Votre paiement pour "${payment.enrollment?.domain?.name}" est en attente depuis ${daysSince} jours.`,
                    type: enums_1.NotificationType.PAYMENT_REMINDER,
                    link: '/payments',
                });
            }
        }
        this.logger.log(`Vérification des rappels de paiement effectuée`);
    }
    async sendWeeklyProgressReports() {
        const activeEnrollments = await this.enrollmentRepository.find({
            where: { status: enums_1.EnrollmentStatus.ACTIVE },
            relations: ['user', 'domain'],
        });
        for (const enrollment of activeEnrollments) {
            if (enrollment.user && enrollment.user.email) {
                const progress = enrollment.progress;
                const subject = progress < 30
                    ? '📚 Ne lâchez pas ! Votre progression cette semaine'
                    : progress < 70
                        ? '📈 Bonne progression ! Continuez comme ça'
                        : '🏆 Presque terminé ! Vous y êtes presque';
                const html = `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #d4900a;">Rapport de progression — ${enrollment.domain?.name}</h2>
            <p>Bonjour ${enrollment.user.firstName || 'Apprenant'},</p>
            <p>Votre progression actuelle : <strong>${progress}%</strong></p>
            ${progress < 50 ? '<p>Vous êtes en bonne voie. Continuez à avancer à votre rythme !</p>' : '<p>Excellent travail ! Vous approchez de la fin de votre formation.</p>'}
            <a href="https://xamxamelite.sn/student/dashboard" style="display: inline-block; background: #d4900a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 16px 0;">
              Accéder à mon espace
            </a>
          </div>
        `;
                await this.emailService.send({
                    to: enrollment.user.email,
                    subject,
                    html,
                });
            }
        }
        this.logger.log(`Rapports hebdomadaires envoyés à ${activeEnrollments.length} apprenants`);
    }
    async cleanupExpiredTokens() {
        const now = new Date();
        const result = await this.userRepository
            .createQueryBuilder()
            .update()
            .set({ resetToken: undefined, resetTokenExpires: undefined })
            .where('resetTokenExpires < :now', { now })
            .execute();
        if (result.affected && result.affected > 0) {
            this.logger.log(`Nettoyé ${result.affected} tokens de reset expirés`);
        }
    }
    async expireStalePayments() {
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        const stalePayments = await this.paymentRepository.find({
            where: {
                status: enums_1.PaymentStatus.PENDING,
                created_at: (0, typeorm_2.LessThan)(sevenDaysAgo),
            },
        });
        for (const payment of stalePayments) {
            payment.status = enums_1.PaymentStatus.FAILED;
            await this.paymentRepository.save(payment);
            if (payment.enrollment) {
                await this.notificationService.create({
                    userId: payment.user.id,
                    title: 'Paiement expiré',
                    message: 'Votre session de paiement a expiré. Veuillez réessayer.',
                    type: enums_1.NotificationType.SYSTEM,
                    link: '/payments',
                });
            }
        }
        if (stalePayments.length > 0) {
            this.logger.log(`Marqué ${stalePayments.length} paiements obsolètes comme échoués`);
        }
    }
    async autoGenerateCertificates() {
        const eligibleEnrollments = await this.enrollmentRepository.find({
            where: {
                status: enums_1.EnrollmentStatus.COMPLETED,
                certificateIssued: false,
                progress: 100,
            },
            relations: ['user', 'domain'],
        });
        this.logger.log(`${eligibleEnrollments.length} apprenants éligibles pour un certificat`);
        for (const enrollment of eligibleEnrollments) {
            await this.notificationService.create({
                userId: enrollment.user.id,
                title: '🏆 Félicitations !',
                message: `Vous êtes éligible au certificat "${enrollment.domain?.name}". Contactez l'administration pour le recevoir.`,
                type: enums_1.NotificationType.CERTIFICATE_READY,
                link: '/certificates',
            });
        }
    }
};
exports.TasksService = TasksService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_HOUR),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksService.prototype, "checkOverdueSubmissions", null);
__decorate([
    (0, schedule_1.Cron)('0 9 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksService.prototype, "sendPaymentReminders", null);
__decorate([
    (0, schedule_1.Cron)('0 8 * * 1'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksService.prototype, "sendWeeklyProgressReports", null);
__decorate([
    (0, schedule_1.Cron)('0 0 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksService.prototype, "cleanupExpiredTokens", null);
__decorate([
    (0, schedule_1.Cron)('0 2 * * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksService.prototype, "expireStalePayments", null);
__decorate([
    (0, schedule_1.Cron)('0 6 1 * *'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], TasksService.prototype, "autoGenerateCertificates", null);
exports.TasksService = TasksService = TasksService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(1, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(3, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        notification_service_1.NotificationService,
        email_service_1.EmailService])
], TasksService);
//# sourceMappingURL=tasks.service.js.map