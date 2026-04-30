"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const app_module_1 = require("./app.module");
const global_exception_filter_1 = require("./common/filters/global-exception.filter");
const transform_interceptor_1 = require("./common/interceptors/transform.interceptor");
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
const jwt_auth_guard_1 = require("./common/guards/jwt-auth.guard");
const helmet_1 = require("helmet");
const bodyParser = require("body-parser");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        cors: true,
        logger: ['error', 'warn', 'log', 'debug', 'verbose'],
        rawBody: true,
    });
    app.use((0, helmet_1.default)());
    app.use((req, res, next) => {
        if (req.originalUrl === '/api/payments/webhook') {
            bodyParser.raw({ type: '*/*' })(req, res, next);
        }
        else {
            next();
        }
    });
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
            enableImplicitConversion: true,
        },
    }));
    const reflector = app.get(core_1.Reflector);
    app.useGlobalGuards(new jwt_auth_guard_1.JwtAuthGuard(reflector));
    app.useGlobalFilters(new global_exception_filter_1.GlobalExceptionFilter());
    app.useGlobalInterceptors(new transform_interceptor_1.TransformInterceptor(), new logging_interceptor_1.LoggingInterceptor());
    const config = new swagger_1.DocumentBuilder()
        .setTitle('XAM XAM Elite API')
        .setDescription('API documentation for XAM XAM Elite E-Learning Platform — Hybrid School (Présentiel + En ligne)')
        .setVersion('1.0')
        .addBearerAuth()
        .addTag('auth', 'Authentication endpoints')
        .addTag('users', 'User management')
        .addTag('domains', 'Training domains')
        .addTag('courses', 'Course management')
        .addTag('lessons', 'Lesson management')
        .addTag('quizzes', 'Quiz management')
        .addTag('progress', 'Progress tracking')
        .addTag('certificates', 'Certificate management')
        .addTag('payments', 'Payment processing')
        .addTag('forum', 'Forum discussions')
        .addTag('chat', 'Chat messaging')
        .addTag('sessions', 'Online & in-person sessions (webinaires, présentiel)')
        .addTag('promo-codes', 'Promo codes & discounts')
        .addTag('support-tickets', 'Help desk & support tickets')
        .addTag('audit-logs', 'Audit trail & compliance')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });
    app.enableCors({
        origin: process.env.FRONTEND_URL || 'http://localhost:4200',
        credentials: true,
    });
    const port = process.env.PORT || 3000;
    await app.listen(port);
    const logger = new common_1.Logger('NestApplication');
    logger.log(`🚀 Application is running on port ${port}`);
    logger.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map