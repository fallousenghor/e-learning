import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { EnrollmentType, LearningMode } from '../../../utils/enums';

export class CreateEnrollmentDto {
  @ApiProperty({ format: 'uuid' })
  @IsString()
  domainId: string;

  @ApiProperty({
    enum: EnrollmentType,
    required: false,
    default: EnrollmentType.ONLINE_ONLY,
  })
  @IsOptional()
  @IsEnum(EnrollmentType)
  enrollmentType?: EnrollmentType;

  @ApiProperty({
    enum: LearningMode,
    required: false,
    default: LearningMode.ONLINE,
  })
  @IsOptional()
  @IsEnum(LearningMode)
  learningMode?: LearningMode;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  promoCode?: string;
}

export class UpdateEnrollmentDto {
  @ApiProperty({
    enum: [
      'ACTIVE',
      'COMPLETED',
      'SUSPENDED',
      'CANCELED',
      'GRADUATED',
      'DROPPED_OUT',
    ],
    required: false,
  })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  internshipValidated?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  finalProjectDefended?: boolean;
}
