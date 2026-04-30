import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
const Stripe = require('stripe');
import type { Stripe as StripeType } from 'stripe';
import { Payment } from '../../database/entities/payment.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { Domain } from '../../database/entities/domain.entity';
import { User } from '../../database/entities/user.entity';
import {
  PaymentStatus,
  PaymentMethod,
  EnrollmentStatus,
} from '../../utils/enums';

@Injectable()
export class PaymentService {
  private stripe: InstanceType<typeof Stripe>;

  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private configService: ConfigService,
  ) {
    this.stripe = new Stripe(
      this.configService.get<string>('stripe.secretKey') ||
        'sk_test_placeholder',
      { apiVersion: '2026-03-25.dahlia' as any },
    );
  }

  async initiatePayment(
    userId: string,
    enrollmentId: string,
    method: PaymentMethod = PaymentMethod.STRIPE,
  ): Promise<{ checkoutUrl: string; paymentId: string }> {
    // Get enrollment with domain info
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id: enrollmentId },
      relations: ['domain'],
    });

    if (!enrollment) {
      throw new BadRequestException('Enrollment not found');
    }

    if (enrollment.paymentStatus === PaymentStatus.COMPLETED) {
      throw new BadRequestException('Enrollment already paid');
    }

    // Get user email for Stripe customer
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    const amount = enrollment.domain.price;
    const domainName = enrollment.domain.name;

    // Create payment record
    const payment = this.paymentRepository.create({
      user: { id: userId },
      enrollment: { id: enrollmentId },
      amount,
      paymentMethod: method,
      status: PaymentStatus.PENDING,
      currency: 'XOF',
    });

    await this.paymentRepository.save(payment);

    // Create Stripe Checkout Session
    // Note: Stripe doesn't support XOF, so we convert to smallest currency unit
    // For production, consider using a payment provider that supports XOF (Wave, Payteck)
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
            unit_amount: Math.round(amount), // Amount in cents/centimes
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      customer_email: user.email,
      success_url: `${this.configService.get<string>('app.frontendUrl')}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${this.configService.get<string>('app.frontendUrl')}/payment/cancel`,
      metadata: {
        paymentId: payment.id,
        enrollmentId,
        userId,
      },
    });

    // Update payment with Stripe session ID
    await this.paymentRepository.update(payment.id, {
      transactionId: session.id,
    });

    return {
      checkoutUrl: session.url,
      paymentId: payment.id,
    };
  }

  async handleWebhook(payload: Buffer, signature: string): Promise<void> {
    const webhookSecret = this.configService.get<string>(
      'stripe.webhookSecret',
    );

    let event: any;

    try {
      // Verify Stripe signature
      event = this.stripe.webhooks.constructEvent(
        payload,
        signature,
        webhookSecret,
      );
    } catch (err) {
      throw new BadRequestException(
        `Webhook signature verification failed: ${err.message}`,
      );
    }

    // Handle different event types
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
        // Find payment by transaction ID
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
        // Log unhandled webhook event type - not critical for payment processing
        break;
    }
  }

  async markAsCompleted(
    paymentId: string,
    transactionId: string,
  ): Promise<void> {
    await this.paymentRepository.update(paymentId, {
      status: PaymentStatus.COMPLETED,
      transactionId,
    });

    // Update enrollment payment status
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['enrollment'],
    });

    if (payment?.enrollment) {
      await this.enrollmentRepository.update(payment.enrollment.id, {
        paymentStatus: PaymentStatus.COMPLETED,
        status: EnrollmentStatus.ACTIVE,
        startDate: new Date(),
      });
    }
  }

  async markAsFailed(paymentId: string): Promise<void> {
    await this.paymentRepository.update(paymentId, {
      status: PaymentStatus.FAILED,
    });
  }

  async markAsRefunded(paymentId: string): Promise<void> {
    await this.paymentRepository.update(paymentId, {
      status: PaymentStatus.REFUNDED,
    });

    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['enrollment'],
    });

    if (payment?.enrollment) {
      await this.enrollmentRepository.update(payment.enrollment.id, {
        paymentStatus: PaymentStatus.REFUNDED,
        status: EnrollmentStatus.CANCELED,
      });
    }
  }

  async findByUser(userId: string): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: { user: { id: userId } },
      relations: ['enrollment', 'enrollment.domain'],
      order: { created_at: 'DESC' },
    });
  }

  async findAll(
    page = 1,
    limit = 20,
  ): Promise<{ payments: Payment[]; total: number }> {
    const [payments, total] = await this.paymentRepository.findAndCount({
      relations: ['user', 'enrollment', 'enrollment.domain'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { payments, total };
  }

  async refundPayment(paymentId: string): Promise<void> {
    const payment = await this.paymentRepository.findOne({
      where: { id: paymentId },
      relations: ['enrollment'],
    });

    if (!payment) {
      throw new BadRequestException('Payment not found');
    }

    if (payment.status !== PaymentStatus.COMPLETED) {
      throw new BadRequestException('Payment must be completed to refund');
    }

    // Create Stripe refund
    await this.stripe.refunds.create({
      payment_intent: payment.transactionId,
    });

    // Update payment and enrollment status
    await this.markAsRefunded(paymentId);
  }
}
