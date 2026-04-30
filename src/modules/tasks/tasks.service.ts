import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Payment } from '../../database/entities/payment.entity';
import { User } from '../../database/entities/user.entity';
import { Submission } from '../../database/entities/submission.entity';
import {
  EnrollmentStatus,
  PaymentStatus,
  SubmissionStatus,
  NotificationType,
} from '../../utils/enums';
import { NotificationService } from '../notifications/notification.service';
import { EmailService } from '../email/email.service';

/**
 * TasksService — Tâches planifiées (cron jobs) pour l'automatisation.
 */
@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Submission)
    private submissionRepository: Repository<Submission>,
    private notificationService: NotificationService,
    private emailService: EmailService,
  ) {}

  /**
   * Toutes les heures : vérifier les soumissions en retard
   */
  @Cron(CronExpression.EVERY_HOUR)
  async checkOverdueSubmissions() {
    const now = new Date();
    const overdue = await this.submissionRepository
      .createQueryBuilder('s')
      .innerJoinAndSelect('s.lesson', 'lesson')
      .innerJoinAndSelect('s.user', 'user')
      .where('s.status = :status', { status: SubmissionStatus.PENDING })
      .andWhere('lesson.deadline < :now', { now })
      .getMany();

    for (const submission of overdue) {
      submission.status = SubmissionStatus.LATE;
      await this.submissionRepository.save(submission);

      await this.notificationService.create({
        userId: submission.user.id,
        title: 'Devoir en retard',
        message: `Votre devoir "${submission.lesson.title}" a dépassé la date limite.`,
        type: NotificationType.DEADLINE_REMINDER,
        link: `/courses/${submission.lesson.course?.id}/lessons/${submission.lesson.id}`,
      });
    }

    if (overdue.length > 0) {
      this.logger.log(`Marqué ${overdue.length} soumissions comme en retard`);
    }
  }

  /**
   * Chaque jour à 9h : rappeler les paiements en attente
   */
  @Cron('0 9 * * *')
  async sendPaymentReminders() {
    const pendingPayments = await this.paymentRepository.find({
      where: { status: PaymentStatus.PENDING },
      relations: ['user', 'enrollment', 'enrollment.domain'],
    });

    for (const payment of pendingPayments) {
      const daysSince = Math.floor(
        (Date.now() - payment.created_at.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysSince > 3) {
        await this.notificationService.create({
          userId: payment.user.id,
          title: 'Rappel de paiement',
          message: `Votre paiement pour "${payment.enrollment?.domain?.name}" est en attente depuis ${daysSince} jours.`,
          type: NotificationType.PAYMENT_REMINDER,
          link: '/payments',
        });
      }
    }

    this.logger.log(`Vérification des rappels de paiement effectuée`);
  }

  /**
   * Chaque lundi à 8h : envoyer le rapport hebdomadaire de progression
   */
  @Cron('0 8 * * 1')
  async sendWeeklyProgressReports() {
    const activeEnrollments = await this.enrollmentRepository.find({
      where: { status: EnrollmentStatus.ACTIVE },
      relations: ['user', 'domain'],
    });

    for (const enrollment of activeEnrollments) {
      if (enrollment.user && enrollment.user.email) {
        const progress = enrollment.progress;
        const subject =
          progress < 30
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

    this.logger.log(
      `Rapports hebdomadaires envoyés à ${activeEnrollments.length} apprenants`,
    );
  }

  /**
   * Chaque nuit à minuit : nettoyer les tokens de reset expirés
   */
  @Cron('0 0 * * *')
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

  /**
   * Chaque nuit à 2h : marquer les paiements pending > 7 jours comme failed
   */
  @Cron('0 2 * * *')
  async expireStalePayments() {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const stalePayments = await this.paymentRepository.find({
      where: {
        status: PaymentStatus.PENDING,
        created_at: LessThan(sevenDaysAgo),
      },
    });

    for (const payment of stalePayments) {
      payment.status = PaymentStatus.FAILED;
      await this.paymentRepository.save(payment);

      if (payment.enrollment) {
        await this.notificationService.create({
          userId: payment.user.id,
          title: 'Paiement expiré',
          message: 'Votre session de paiement a expiré. Veuillez réessayer.',
          type: NotificationType.SYSTEM,
          link: '/payments',
        });
      }
    }

    if (stalePayments.length > 0) {
      this.logger.log(
        `Marqué ${stalePayments.length} paiements obsolètes comme échoués`,
      );
    }
  }

  /**
   * Chaque mois le 1er à 6h : générer les certificats pour les apprenants éligibles
   */
  @Cron('0 6 1 * *')
  async autoGenerateCertificates() {
    const eligibleEnrollments = await this.enrollmentRepository.find({
      where: {
        status: EnrollmentStatus.COMPLETED,
        certificateIssued: false,
        progress: 100,
      },
      relations: ['user', 'domain'],
    });

    this.logger.log(
      `${eligibleEnrollments.length} apprenants éligibles pour un certificat`,
    );

    // Note: La génération effective se fait via CertificateService
    // Ce cron marque juste les enrollments qui répondent aux critères
    for (const enrollment of eligibleEnrollments) {
      await this.notificationService.create({
        userId: enrollment.user.id,
        title: '🏆 Félicitations !',
        message: `Vous êtes éligible au certificat "${enrollment.domain?.name}". Contactez l'administration pour le recevoir.`,
        type: NotificationType.CERTIFICATE_READY,
        link: '/certificates',
      });
    }
  }
}
