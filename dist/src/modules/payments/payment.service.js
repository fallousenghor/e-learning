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
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const Stripe = require('stripe');
const payment_entity_1 = require("../../database/entities/payment.entity");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const domain_entity_1 = require("../../database/entities/domain.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const enums_1 = require("../../utils/enums");
let PaymentService = class PaymentService {
    paymentRepository;
    enrollmentRepository;
    domainRepository;
    userRepository;
    configService;
    stripe;
    constructor(paymentRepository, enrollmentRepository, domainRepository, userRepository, configService) {
        this.paymentRepository = paymentRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.domainRepository = domainRepository;
        this.userRepository = userRepository;
        this.configService = configService;
        this.stripe = new Stripe(this.configService.get('stripe.secretKey') ||
            'sk_test_placeholder', { apiVersion: '2026-03-25.dahlia' });
    }
    async initiatePayment(userId, enrollmentId, method = enums_1.PaymentMethod.STRIPE) {
        const enrollment = await this.enrollmentRepository.findOne({
            where: { id: enrollmentId },
            relations: ['domain'],
        });
        if (!enrollment) {
            throw new common_1.BadRequestException('Enrollment not found');
        }
        if (enrollment.paymentStatus === enums_1.PaymentStatus.COMPLETED) {
            throw new common_1.BadRequestException('Enrollment already paid');
        }
        const user = await this.userRepository.findOne({
            where: { id: userId },
        });
        if (!user) {
            throw new common_1.BadRequestException('User not found');
        }
        const amount = enrollment.domain.price;
        const domainName = enrollment.domain.name;
        const payment = this.paymentRepository.create({
            user: { id: userId },
            enrollment: { id: enrollmentId },
            amount,
            paymentMethod: method,
            status: enums_1.PaymentStatus.PENDING,
            currency: 'XOF',
        });
        await this.paymentRepository.save(payment);
        const session = await this.stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'xof',
                        product_data: {
                            name: `Formation: ${domainName}`,
                            description: `Inscription à ${domainName} - XAM XAM Elite`,
                        },
                        unit_amount: Math.round(amount),
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            customer_email: user.email,
            success_url: `${this.configService.get('app.frontendUrl')}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${this.configService.get('app.frontendUrl')}/payment/cancel`,
            metadata: {
                paymentId: payment.id,
                enrollmentId,
                userId,
            },
        });
        await this.paymentRepository.update(payment.id, {
            transactionId: session.id,
        });
        return {
            checkoutUrl: session.url,
            paymentId: payment.id,
        };
    }
    async handleWebhook(payload, signature) {
        const webhookSecret = this.configService.get('stripe.webhookSecret');
        let event;
        try {
            event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret);
        }
        catch (err) {
            throw new common_1.BadRequestException(`Webhook signature verification failed: ${err.message}`);
        }
        switch (event.type) {
            case 'checkout.session.completed': {
                const session = event.data.object;
                const paymentId = session.metadata?.paymentId;
                const enrollmentId = session.metadata?.enrollmentId;
                if (paymentId && enrollmentId) {
                    await this.markAsCompleted(paymentId, session.id);
                }
                break;
            }
            case 'checkout.session.expired': {
                const session = event.data.object;
                const paymentId = session.metadata?.paymentId;
                if (paymentId) {
                    await this.markAsFailed(paymentId);
                }
                break;
            }
            case 'payment_intent.payment_failed': {
                const paymentIntent = event.data.object;
                const payment = await this.paymentRepository.findOne({
                    where: { transactionId: paymentIntent.id },
                });
                if (payment) {
                    await this.markAsFailed(payment.id);
                }
                break;
            }
            case 'charge.refunded': {
                const charge = event.data.object;
                const payment = await this.paymentRepository.findOne({
                    where: { transactionId: charge.id },
                    relations: ['enrollment'],
                });
                if (payment) {
                    await this.markAsRefunded(payment.id);
                }
                break;
            }
            default:
                break;
        }
    }
    async markAsCompleted(paymentId, transactionId) {
        await this.paymentRepository.update(paymentId, {
            status: enums_1.PaymentStatus.COMPLETED,
            transactionId,
        });
        const payment = await this.paymentRepository.findOne({
            where: { id: paymentId },
            relations: ['enrollment'],
        });
        if (payment?.enrollment) {
            await this.enrollmentRepository.update(payment.enrollment.id, {
                paymentStatus: enums_1.PaymentStatus.COMPLETED,
                status: enums_1.EnrollmentStatus.ACTIVE,
                startDate: new Date(),
            });
        }
    }
    async markAsFailed(paymentId) {
        await this.paymentRepository.update(paymentId, {
            status: enums_1.PaymentStatus.FAILED,
        });
    }
    async markAsRefunded(paymentId) {
        await this.paymentRepository.update(paymentId, {
            status: enums_1.PaymentStatus.REFUNDED,
        });
        const payment = await this.paymentRepository.findOne({
            where: { id: paymentId },
            relations: ['enrollment'],
        });
        if (payment?.enrollment) {
            await this.enrollmentRepository.update(payment.enrollment.id, {
                paymentStatus: enums_1.PaymentStatus.REFUNDED,
                status: enums_1.EnrollmentStatus.CANCELED,
            });
        }
    }
    async findByUser(userId) {
        return this.paymentRepository.find({
            where: { user: { id: userId } },
            relations: ['enrollment', 'enrollment.domain'],
            order: { created_at: 'DESC' },
        });
    }
    async findAll(page = 1, limit = 20) {
        const [payments, total] = await this.paymentRepository.findAndCount({
            relations: ['user', 'enrollment', 'enrollment.domain'],
            order: { created_at: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        return { payments, total };
    }
    async refundPayment(paymentId) {
        const payment = await this.paymentRepository.findOne({
            where: { id: paymentId },
            relations: ['enrollment'],
        });
        if (!payment) {
            throw new common_1.BadRequestException('Payment not found');
        }
        if (payment.status !== enums_1.PaymentStatus.COMPLETED) {
            throw new common_1.BadRequestException('Payment must be completed to refund');
        }
        await this.stripe.refunds.create({
            payment_intent: payment.transactionId,
        });
        await this.markAsRefunded(paymentId);
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(payment_entity_1.Payment)),
    __param(1, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(2, (0, typeorm_1.InjectRepository)(domain_entity_1.Domain)),
    __param(3, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        config_1.ConfigService])
], PaymentService);
//# sourceMappingURL=payment.service.js.map