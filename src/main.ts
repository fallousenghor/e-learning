import { NestFactory, Reflector } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import helmet from 'helmet';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    cors: true,
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
    rawBody: true, // Enable raw body for Stripe webhook
  });

  // Security
  app.use(helmet());

  // Enable raw body parsing for Stripe webhook
  app.use((req, res, next) => {
    if (req.originalUrl === '/api/payments/webhook') {
      bodyParser.raw({ type: '*/*' })(req, res, next);
    } else {
      next();
    }
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global auth guard — all routes require auth by default unless @Public()
  const reflector = app.get(Reflector);
  app.useGlobalGuards(new JwtAuthGuard(reflector));

  // Global filters
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(
    new TransformInterceptor(),
    new LoggingInterceptor(),
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('XAM XAM Elite API')
    .setDescription(
      'API documentation for XAM XAM Elite E-Learning Platform — Hybrid School (Présentiel + En ligne)',
    )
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

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  // CORS
  app.enableCors({
    origin: process.env.FRONTEND_URL || 'http://localhost:4200',
    credentials: true,
  });

  const port = process.env.PORT || 3000;
  await app.listen(port);

  const logger = new Logger('NestApplication');
  logger.log(`🚀 Application is running on port ${port}`);
  logger.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
