import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSubmissionDto {
  @ApiProperty({ format: 'uuid' })
  @IsString()
  lessonId: string;

  @ApiProperty()
  @IsString()
  fileUrl: string;
}

export class GradeSubmissionDto {
  @ApiProperty()
  @IsString()
  score: number;

  @ApiProperty({ required: false })
  @IsString()
  feedback?: string;
}
