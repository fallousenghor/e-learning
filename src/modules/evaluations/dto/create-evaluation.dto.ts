import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { SessionType } from '../../../utils/enums';

export class CreateEvaluationDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({ format: 'uuid' })
  @IsString()
  courseId: string;

  @ApiProperty({ default: 10 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  totalQuestions?: number;

  @ApiProperty({ default: 60 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  passingScore?: number;

  @ApiProperty({ default: 30 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  timeLimitMinutes?: number;

  @ApiProperty({ enum: ['quiz', 'exam'], default: 'quiz' })
  @IsOptional()
  @IsString()
  type?: 'quiz' | 'exam';
}
