import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  Min,
  Max,
  IsArray,
  IsUUID,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { DomainStatus, LearningMode } from '../../../utils/enums';

export class CreateDomainDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  slug: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ default: 6 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(24)
  durationMonths?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxStudents?: number;

  @ApiProperty({ enum: DomainStatus, default: DomainStatus.ACTIVE })
  @IsOptional()
  @IsEnum(DomainStatus)
  status?: DomainStatus;

  // Hybrid school fields
  @ApiProperty({ enum: LearningMode, isArray: true, required: false })
  @IsOptional()
  @IsArray()
  @IsEnum(LearningMode, { each: true })
  availableLearningModes?: LearningMode[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  prerequisites?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  targetAudience?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  careerOutcomes?: string;

  @ApiProperty({ required: false, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  formateurLeadId?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  formateurIds?: string[];
}

export class UpdateDomainDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(24)
  durationMonths?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  maxStudents?: number;

  @ApiProperty({ enum: DomainStatus, required: false })
  @IsOptional()
  @IsEnum(DomainStatus)
  status?: DomainStatus;

  @ApiProperty({ enum: LearningMode, isArray: true, required: false })
  @IsOptional()
  @IsArray()
  @IsEnum(LearningMode, { each: true })
  availableLearningModes?: LearningMode[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  prerequisites?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  targetAudience?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  careerOutcomes?: string;

  @ApiProperty({ required: false, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  formateurLeadId?: string;

  @ApiProperty({ required: false, type: [String] })
  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true })
  formateurIds?: string[];
}
