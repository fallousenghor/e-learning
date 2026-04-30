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
Object.defineProperty(exports, "__esModule", { value: true });
exports.MetricsService = void 0;
const common_1 = require("@nestjs/common");
const prom_client_1 = require("prom-client");
let MetricsService = class MetricsService {
    registry;
    httpRequestsTotal;
    httpRequestsInFlight;
    httpRequestDuration;
    userRegistrationsTotal;
    enrollmentsTotal;
    quizSubmissionsTotal;
    certificatesIssuedTotal;
    paymentsTotal;
    activeUsers;
    activeConnections;
    databaseQueryDuration;
    cacheHits;
    cacheMisses;
    constructor() {
        this.registry = new prom_client_1.Registry();
        this.httpRequestsTotal = new prom_client_1.Counter({
            name: 'http_requests_total',
            help: 'Total number of HTTP requests',
            labelNames: ['method', 'route', 'status_code'],
            registers: [this.registry],
        });
        this.httpRequestsInFlight = new prom_client_1.Gauge({
            name: 'http_requests_in_flight',
            help: 'Number of HTTP requests currently being processed',
            registers: [this.registry],
        });
        this.httpRequestDuration = new prom_client_1.Histogram({
            name: 'http_request_duration_seconds',
            help: 'Duration of HTTP requests in seconds',
            labelNames: ['method', 'route', 'status_code'],
            buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
            registers: [this.registry],
        });
        this.userRegistrationsTotal = new prom_client_1.Counter({
            name: 'user_registrations_total',
            help: 'Total number of user registrations',
            labelNames: ['role'],
            registers: [this.registry],
        });
        this.enrollmentsTotal = new prom_client_1.Counter({
            name: 'enrollments_total',
            help: 'Total number of enrollments',
            labelNames: ['domain'],
            registers: [this.registry],
        });
        this.quizSubmissionsTotal = new prom_client_1.Counter({
            name: 'quiz_submissions_total',
            help: 'Total number of quiz submissions',
            labelNames: ['quiz_id', 'passed'],
            registers: [this.registry],
        });
        this.certificatesIssuedTotal = new prom_client_1.Counter({
            name: 'certificates_issued_total',
            help: 'Total number of certificates issued',
            labelNames: ['domain'],
            registers: [this.registry],
        });
        this.paymentsTotal = new prom_client_1.Counter({
            name: 'payments_total',
            help: 'Total number of payments',
            labelNames: ['status', 'method'],
            registers: [this.registry],
        });
        this.activeUsers = new prom_client_1.Gauge({
            name: 'active_users',
            help: 'Number of currently active users',
            registers: [this.registry],
        });
        this.activeConnections = new prom_client_1.Gauge({
            name: 'active_connections',
            help: 'Number of active WebSocket connections',
            registers: [this.registry],
        });
        this.databaseQueryDuration = new prom_client_1.Histogram({
            name: 'database_query_duration_seconds',
            help: 'Duration of database queries in seconds',
            buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1],
            registers: [this.registry],
        });
        this.cacheHits = new prom_client_1.Counter({
            name: 'cache_hits_total',
            help: 'Total number of cache hits',
            registers: [this.registry],
        });
        this.cacheMisses = new prom_client_1.Counter({
            name: 'cache_misses_total',
            help: 'Total number of cache misses',
            registers: [this.registry],
        });
        this.registry.setDefaultLabels({ app: 'xamxam-backend' });
    }
    async onModuleInit() {
        setInterval(() => {
            this.collectDefaultMetrics();
        }, 10000);
    }
    collectDefaultMetrics() {
    }
    async getMetrics() {
        return this.registry.metrics();
    }
    async getMetricsAsJson() {
        return this.registry.getMetricsAsJSON();
    }
    incrementUserRegistration(role) {
        this.userRegistrationsTotal.inc({ role });
    }
    incrementEnrollment(domain) {
        this.enrollmentsTotal.inc({ domain });
    }
    recordQuizSubmission(quizId, passed) {
        this.quizSubmissionsTotal.inc({
            quiz_id: quizId,
            passed: passed.toString(),
        });
    }
    issueCertificate(domain) {
        this.certificatesIssuedTotal.inc({ domain });
    }
    recordPayment(status, method) {
        this.paymentsTotal.inc({ status, method });
    }
    recordCacheHit() {
        this.cacheHits.inc();
    }
    recordCacheMiss() {
        this.cacheMisses.inc();
    }
    setActiveUsers(count) {
        this.activeUsers.set(count);
    }
    setActiveConnections(count) {
        this.activeConnections.set(count);
    }
    observeDatabaseQuery(duration) {
        this.databaseQueryDuration.observe(duration);
    }
};
exports.MetricsService = MetricsService;
exports.MetricsService = MetricsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], MetricsService);
//# sourceMappingURL=metrics.service.js.map