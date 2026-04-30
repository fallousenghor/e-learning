"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const throttler_1 = require("@nestjs/throttler");
const schedule_1 = require("@nestjs/schedule");
const auth_module_1 = require("./modules/auth/auth.module");
const user_module_1 = require("./modules/users/user.module");
const domain_module_1 = require("./modules/domains/domain.module");
const course_module_1 = require("./modules/courses/course.module");
const lesson_module_1 = require("./modules/lessons/lesson.module");
const quiz_module_1 = require("./modules/quizzes/quiz.module");
const question_module_1 = require("./modules/questions/question.module");
const progress_module_1 = require("./modules/progress/progress.module");
const certificate_module_1 = require("./modules/certificates/certificate.module");
const payment_module_1 = require("./modules/payments/payment.module");
const forum_module_1 = require("./modules/forum/forum.module");
const chat_module_1 = require("./modules/chat/chat.module");
const cloudinary_module_1 = require("./modules/cloudinary/cloudinary.module");
const submission_module_1 = require("./modules/submissions/submission.module");
const enrollment_module_1 = require("./modules/enrollments/enrollment.module");
const notification_module_1 = require("./modules/notifications/notification.module");
const analytics_module_1 = require("./modules/analytics/analytics.module");
const email_module_1 = require("./modules/email/email.module");
const metrics_module_1 = require("./modules/metrics/metrics.module");
const session_module_1 = require("./modules/sessions/session.module");
const promo_code_module_1 = require("./modules/promo-codes/promo-code.module");
const support_ticket_module_1 = require("./modules/support-tickets/support-ticket.module");
const audit_log_module_1 = require("./modules/audit-log/audit-log.module");
const formations_module_1 = require("./modules/formations/formations.module");
const evaluations_module_1 = require("./modules/evaluations/evaluations.module");
const reports_module_1 = require("./modules/reports/reports.module");
const health_module_1 = require("./modules/health/health.module");
const tasks_module_1 = require("./modules/tasks/tasks.module");
const database_config_1 = require("./config/database.config");
const jwt_config_1 = require("./config/jwt.config");
const cloudinary_config_1 = require("./config/cloudinary.config");
const app_config_1 = require("./config/app.config");
const stripe_config_1 = require("./config/stripe.config");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            schedule_1.ScheduleModule.forRoot(),
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                envFilePath: '.env',
                load: [
                    database_config_1.default,
                    jwt_config_1.default,
                    cloudinary_config_1.default,
                    app_config_1.default,
                    stripe_config_1.default,
                ],
            }),
            typeorm_1.TypeOrmModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    type: 'postgres',
                    url: configService.get('database.url'),
                    synchronize: true,
                    autoLoadEntities: true,
                    logging: false,
                    ssl: process.env.NODE_ENV === 'production'
                        ? { rejectUnauthorized: true }
                        : { rejectUnauthorized: false },
                }),
                inject: [config_1.ConfigService],
            }),
            throttler_1.ThrottlerModule.forRootAsync({
                imports: [config_1.ConfigModule],
                useFactory: async (configService) => ({
                    throttlers: [
                        {
                            ttl: configService.get('app.throttleTtl') || 60,
                            limit: configService.get('app.throttleLimit') || 100,
                        },
                    ],
                }),
                inject: [config_1.ConfigService],
            }),
            auth_module_1.AuthModule,
            user_module_1.UserModule,
            domain_module_1.DomainModule,
            course_module_1.CourseModule,
            lesson_module_1.LessonModule,
            quiz_module_1.QuizModule,
            question_module_1.QuestionModule,
            progress_module_1.ProgressModule,
            certificate_module_1.CertificateModule,
            payment_module_1.PaymentModule,
            forum_module_1.ForumModule,
            chat_module_1.ChatModule,
            cloudinary_module_1.CloudinaryModule,
            submission_module_1.SubmissionModule,
            enrollment_module_1.EnrollmentModule,
            notification_module_1.NotificationModule,
            analytics_module_1.AnalyticsModule,
            email_module_1.EmailModule,
            metrics_module_1.MetricsModule,
            session_module_1.SessionModule,
            formations_module_1.FormationsModule,
            evaluations_module_1.EvaluationsModule,
            reports_module_1.ReportsModule,
            promo_code_module_1.PromoCodeModule,
            support_ticket_module_1.SupportTicketModule,
            audit_log_module_1.AuditLogModule,
            health_module_1.HealthModule,
            tasks_module_1.TasksModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map