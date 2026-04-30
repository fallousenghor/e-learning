import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  Min,
  IsBoolean,
  IsDateString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LessonContentType, LessonStatus } from '../../../utils/enums';

export class CreateLessonDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({ enum: LessonContentType })
  @IsEnum(LessonContentType)
  contentType: LessonContentType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  liveSessionUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  presentielLocation?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  durationMinutes?: number;

  @ApiProperty({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  orderIndex?: number;

  @ApiProperty({ format: 'uuid' })
  @IsString()
  courseId: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  unlockAfterLessonId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isLocked?: boolean;

  @ApiProperty({ enum: LessonStatus, default: LessonStatus.DRAFT, required: false })
  @IsOptional()
  @IsEnum(LessonStatus)
  status?: LessonStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}

export class UpdateLessonDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ enum: LessonContentType, required: false })
  @IsOptional()
  @IsEnum(LessonContentType)
  contentType?: LessonContentType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  content?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  videoUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  liveSessionUrl?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  presentielLocation?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  durationMinutes?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(0)
  orderIndex?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsBoolean()
  isLocked?: boolean;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  unlockAfterLessonId?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  courseId?: string;

  @ApiProperty({ enum: LessonStatus, required: false })
  @IsOptional()
  @IsEnum(LessonStatus)
  status?: LessonStatus;

  @ApiProperty({ required: false, nullable: true })
  @IsOptional()
  @IsDateString()
  publishedAt?: string;
}
