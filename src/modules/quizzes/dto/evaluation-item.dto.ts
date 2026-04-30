import { ApiProperty } from '@nestjs/swagger';

export class EvaluationItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  formation: string; // formation/domain name

  @ApiProperty({ enum: ['quiz', 'exam', 'assignment'] })
  type: string;

  @ApiProperty({ required: false, nullable: true })
  date?: string | null;

  @ApiProperty({ required: false, nullable: true })
  score?: number | null;

  @ApiProperty()
  max: number;

  @ApiProperty({ enum: ['passed', 'failed', 'pending', 'graded', 'submitted', 'late'] })
  status: string;

  // Additional optional fields
  @ApiProperty({ required: false })
  lessonTitle?: string;

  @ApiProperty({ required: false })
  domain?: {
    id: string;
    name: string;
    slug: string;
  };

  @ApiProperty({ required: false })
  course?: {
    id: string;
    title: string;
  };

  @ApiProperty({ required: false })
  feedback?: string;

  @ApiProperty({ required: false })
  attemptNumber?: number;

  @ApiProperty({ required: false })
  timeSpentSeconds?: number;

  @ApiProperty({ required: false })
  details?: {
    totalQuestions: number;
    correctAnswers: number;
    answers: unknown[];
  };

  @ApiProperty({ required: false })
  createdAt?: string;

  @ApiProperty({ required: false })
  updatedAt?: string;
}
