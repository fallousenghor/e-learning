import { Entity, Column, OneToOne, OneToMany, JoinColumn } from 'typeorm';
import { IsOptional, Min, Max } from 'class-validator';
import { BaseEntityClass } from './base.entity';
import { Lesson } from './lesson.entity';
import { Question } from './question.entity';

@Entity('quizzes')
export class Quiz extends BaseEntityClass {
  @Column()
  title: string;

  @Column({ name: 'total_questions', default: 0 })
  @Min(1)
  totalQuestions: number;

  @Column({ name: 'passing_score', default: 60 })
  @Min(0)
  @Max(100)
  passingScore: number;

  @Column({ name: 'time_limit_minutes', nullable: true })
  @IsOptional()
  @Min(1)
  timeLimitMinutes: number;

  @Column({ default: false })
  randomize: boolean;

  @Column({ name: 'show_feedback', default: true })
  showFeedback: boolean;

  // Relations
  @OneToOne(() => Lesson, (lesson) => lesson.quiz, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'lesson_id' })
  lesson: Lesson;

  @OneToMany(() => Question, (question) => question.quiz, { cascade: true })
  questions: Question[];
}
