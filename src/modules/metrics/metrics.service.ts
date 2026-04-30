import { Injectable, OnModuleInit } from '@nestjs/common';
import { Counter, Gauge, Histogram, Registry } from 'prom-client';

@Injectable()
export class MetricsService implements OnModuleInit {
  private readonly registry: Registry;

  // HTTP Metrics
  public httpRequestsTotal: Counter;
  public httpRequestsInFlight: Gauge;
  public httpRequestDuration: Histogram;

  // Business Metrics
  public userRegistrationsTotal: Counter;
  public enrollmentsTotal: Counter;
  public quizSubmissionsTotal: Counter;
  public certificatesIssuedTotal: Counter;
  public paymentsTotal: Counter;

  // Application Metrics
  public activeUsers: Gauge;
  public activeConnections: Gauge;
  public databaseQueryDuration: Histogram;
  public cacheHits: Counter;
  public cacheMisses: Counter;

  constructor() {
    this.registry = new Registry();

    // HTTP requests total counter
    this.httpRequestsTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.registry],
    });

    // HTTP requests in flight gauge
    this.httpRequestsInFlight = new Gauge({
      name: 'http_requests_in_flight',
      help: 'Number of HTTP requests currently being processed',
      registers: [this.registry],
    });

    // HTTP request duration histogram
    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
      registers: [this.registry],
    });

    // User registrations
    this.userRegistrationsTotal = new Counter({
      name: 'user_registrations_total',
      help: 'Total number of user registrations',
      labelNames: ['role'],
      registers: [this.registry],
    });

    // Enrollments
    this.enrollmentsTotal = new Counter({
      name: 'enrollments_total',
      help: 'Total number of enrollments',
      labelNames: ['domain'],
      registers: [this.registry],
    });

    // Quiz submissions
    this.quizSubmissionsTotal = new Counter({
      name: 'quiz_submissions_total',
      help: 'Total number of quiz submissions',
      labelNames: ['quiz_id', 'passed'],
      registers: [this.registry],
    });

    // Certificates issued
    this.certificatesIssuedTotal = new Counter({
      name: 'certificates_issued_total',
      help: 'Total number of certificates issued',
      labelNames: ['domain'],
      registers: [this.registry],
    });

    // Payments
    this.paymentsTotal = new Counter({
      name: 'payments_total',
      help: 'Total number of payments',
      labelNames: ['status', 'method'],
      registers: [this.registry],
    });

    // Active users
    this.activeUsers = new Gauge({
      name: 'active_users',
      help: 'Number of currently active users',
      registers: [this.registry],
    });

    // Active WebSocket connections
    this.activeConnections = new Gauge({
      name: 'active_connections',
      help: 'Number of active WebSocket connections',
      registers: [this.registry],
    });

    // Database query duration
    this.databaseQueryDuration = new Histogram({
      name: 'database_query_duration_seconds',
      help: 'Duration of database queries in seconds',
      buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
      registers: [this.registry],
    });

    // Cache hits
    this.cacheHits = new Counter({
      name: 'cache_hits_total',
      help: 'Total number of cache hits',
      registers: [this.registry],
    });

    // Cache misses
    this.cacheMisses = new Counter({
      name: 'cache_misses_total',
      help: 'Total number of cache misses',
      registers: [this.registry],
    });

    // Add default metrics
    this.registry.setDefaultLabels({ app: 'xamxam-backend' });
  }

  async onModuleInit() {
    // Start collecting default metrics
    setInterval(() => {
      this.collectDefaultMetrics();
    }, 10000); // Every 10 seconds
  }

  private collectDefaultMetrics() {
    // This will be called by the /metrics endpoint
  }

  async getMetrics(): Promise<string> {
    return this.registry.metrics();
  }

  async getMetricsAsJson() {
    return this.registry.getMetricsAsJSON();
  }

  // Helper methods for tracking
  incrementUserRegistration(role: string) {
    this.userRegistrationsTotal.inc({ role });
  }

  incrementEnrollment(domain: string) {
    this.enrollmentsTotal.inc({ domain });
  }

  recordQuizSubmission(quizId: string, passed: boolean) {
    this.quizSubmissionsTotal.inc({
      quiz_id: quizId,
      passed: passed.toString(),
    });
  }

  issueCertificate(domain: string) {
    this.certificatesIssuedTotal.inc({ domain });
  }

  recordPayment(status: string, method: string) {
    this.paymentsTotal.inc({ status, method });
  }

  recordCacheHit() {
    this.cacheHits.inc();
  }

  recordCacheMiss() {
    this.cacheMisses.inc();
  }

  setActiveUsers(count: number) {
    this.activeUsers.set(count);
  }

  setActiveConnections(count: number) {
    this.activeConnections.set(count);
  }

  observeDatabaseQuery(duration: number) {
    this.databaseQueryDuration.observe(duration);
  }
}
