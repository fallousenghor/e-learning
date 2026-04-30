import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/users/user.module';
import { DomainModule } from './modules/domains/domain.module';
import { CourseModule } from './modules/courses/course.module';
import { LessonModule } from './modules/lessons/lesson.module';
import { QuizModule } from './modules/quizzes/quiz.module';
import { QuestionModule } from './modules/questions/question.module';
import { ProgressModule } from './modules/progress/progress.module';
import { CertificateModule } from './modules/certificates/certificate.module';
import { PaymentModule } from './modules/payments/payment.module';
import { ForumModule } from './modules/forum/forum.module';
import { ChatModule } from './modules/chat/chat.module';
import { CloudinaryModule } from './modules/cloudinary/cloudinary.module';
import { SubmissionModule } from './modules/submissions/submission.module';
import { EnrollmentModule } from './modules/enrollments/enrollment.module';
import { NotificationModule } from './modules/notifications/notification.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { EmailModule } from './modules/email/email.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { SessionModule } from './modules/sessions/session.module';
import { PromoCodeModule } from './modules/promo-codes/promo-code.module';
import { SupportTicketModule } from './modules/support-tickets/support-ticket.module';
import { AuditLogModule } from './modules/audit-log/audit-log.module';
import { FormationsModule } from './modules/formations/formations.module';
import { EvaluationsModule } from './modules/evaluations/evaluations.module';
import { ReportsModule } from './modules/reports/reports.module';
import { HealthModule } from './modules/health/health.module';
import { TasksModule } from './modules/tasks/tasks.module';
import databaseConfig from './config/database.config';
import jwtConfig from './config/jwt.config';
import cloudinaryConfig from './config/cloudinary.config';
import appConfig from './config/app.config';
import stripeConfig from './config/stripe.config';

@Module({
  imports: [
    // Schedule (cron jobs)
    ScheduleModule.forRoot(),

    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      load: [
        databaseConfig,
        jwtConfig,
        cloudinaryConfig,
        appConfig,
        stripeConfig,
      ],
    }),

    // Database
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('database.url'),
        synchronize: true,
        autoLoadEntities: true,
        logging: false,
        ssl:
          process.env.NODE_ENV === 'production'
            ? { rejectUnauthorized: true }
            : { rejectUnauthorized: false },
      }),
      inject: [ConfigService],
    }),

    // Throttling
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        throttlers: [
          {
            ttl: configService.get<number>('app.throttleTtl') || 60,
            limit: configService.get<number>('app.throttleLimit') || 100,
          },
        ],
      }),
      inject: [ConfigService],
    }),

    // Feature Modules
    AuthModule,
    UserModule,
    DomainModule,
    CourseModule,
    LessonModule,
    QuizModule,
    QuestionModule,
    ProgressModule,
    CertificateModule,
    PaymentModule,
    ForumModule,
    ChatModule,
    CloudinaryModule,
    SubmissionModule,
    EnrollmentModule,
    NotificationModule,
    AnalyticsModule,
     EmailModule,
     MetricsModule,
     SessionModule,
     FormationsModule,
     EvaluationsModule,
     ReportsModule,
     PromoCodeModule,
    SupportTicketModule,
    AuditLogModule,
    HealthModule,
    TasksModule,
  ],
})
export class AppModule {}
