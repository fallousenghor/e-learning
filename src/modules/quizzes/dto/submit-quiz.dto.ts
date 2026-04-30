import { IsString, IsNumber, IsArray, ValidateNested } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class QuizAnswerDto {
  @ApiProperty()
  @IsString()
  questionId: string;

  @ApiProperty()
  @IsString()
  answer: string;
}

export class SubmitQuizDto {
  @ApiProperty({ type: [QuizAnswerDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuizAnswerDto)
  answers: QuizAnswerDto[];

  @ApiProperty({ required: false })
  @IsNumber()
  timeSpentSeconds?: number;
}

export class CreateQuestionDto {
  @ApiProperty()
  @IsString()
  questionText: string;

  @ApiProperty()
  @IsString()
  questionType: string;

  @ApiProperty({ required: false, default: 1 })
  @IsNumber()
  points?: number;

  @ApiProperty({ required: false })
  @IsNumber()
  orderIndex?: number;

  @ApiProperty()
  @IsString()
  quizId: string;
}
