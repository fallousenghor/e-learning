import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaymentMethod } from '../../../utils/enums';

export class InitiatePaymentDto {
  @ApiProperty({ format: 'uuid' })
  @IsString()
  enrollmentId: string;

  @ApiProperty({
    enum: PaymentMethod,
    required: false,
    default: PaymentMethod.STRIPE,
  })
  @IsOptional()
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;
}
