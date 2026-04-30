import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQuizDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({ default: 1 })
  @IsNumber()
  @Min(1)
  totalQuestions: number;

  @ApiProperty({ default: 60 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  passingScore?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  @Min(1)
  timeLimitMinutes?: number;

  @ApiProperty({ default: false })
  @IsOptional()
  @IsBoolean()
  randomize?: boolean;

  @ApiProperty({ default: true })
  @IsOptional()
  @IsBoolean()
  showFeedback?: boolean;
}
