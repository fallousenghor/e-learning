import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { IsOptional, Min } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { QuestionType } from '../../utils/enums';
import { Quiz } from './quiz.entity';

@Entity('questions')
export class Question extends BaseEntityClass {
  @Column({ name: 'question_text', type: 'text' })
  questionText: string;

  @Column({ name: 'question_type', type: 'enum', enum: QuestionType })
  questionType: QuestionType;

  @Column({ type: 'jsonb', nullable: true })
  @IsOptional()
  options: { label: string; value: string; isCorrect: boolean }[];

  @Column({ name: 'correct_answer', type: 'text', nullable: true })
  @IsOptional()
  correctAnswer: string;

  @Column({ default: 1 })
  @Min(1)
  points: number;

  @Column({ name: 'order_index', default: 0 })
  @Min(0)
  orderIndex: number;

  // Relations
  @ManyToOne(() => Quiz, (quiz) => quiz.questions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'quiz_id' })
  quiz: Quiz;
}
