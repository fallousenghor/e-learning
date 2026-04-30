import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  Headers,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Request } from 'express';
import { PaymentService } from './payment.service';
import { AuthGuard } from '@nestjs/passport';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { PaymentMethod } from '../../utils/enums';

interface RequestWithRawBody extends Request {
  rawBody: Buffer;
}

@ApiTags('payments')
@Controller('payments')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post('initiate')
  async initiatePayment(
    @Body() body: { enrollmentId: string; method?: PaymentMethod },
    @CurrentUser('id') userId: string,
  ) {
    return this.paymentService.initiatePayment(
      userId,
      body.enrollmentId,
      body.method,
    );
  }

  @Public()
  @Post('webhook')
  async handleWebhook(
    @Req() request: RequestWithRawBody,
    @Headers('stripe-signature') signature: string,
  ) {
    const rawBody =
      request.rawBody || Buffer.from(JSON.stringify(request.body));
    return this.paymentService.handleWebhook(rawBody, signature);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get()
  async findByUser(@CurrentUser('id') userId: string) {
    return this.paymentService.findByUser(userId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Roles(UserRole.ADMIN)
  @Get('all')
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ) {
    return this.paymentService.findAll(page, limit);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post(':id/refund')
  async refundPayment(@Param('id') paymentId: string) {
    return this.paymentService.refundPayment(paymentId);
  }
}
