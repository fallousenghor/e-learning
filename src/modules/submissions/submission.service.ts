import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Submission } from '../../database/entities/submission.entity';
import { SubmissionStatus } from '../../utils/enums';

@Injectable()
export class SubmissionService {
  constructor(
    @InjectRepository(Submission)
    private submissionRepository: Repository<Submission>,
  ) {}

  async create(
    userId: string,
    lessonId: string,
    fileUrl: string,
  ): Promise<Submission> {
    // Check existing submissions for this lesson
    const existing = await this.submissionRepository.findOne({
      where: { user: { id: userId }, lesson: { id: lessonId } },
    });

    if (existing && existing.attemptsCount >= existing.maxAttempts) {
      throw new NotFoundException('Maximum attempts reached');
    }

    const submission = this.submissionRepository.create({
      user: { id: userId },
      lesson: { id: lessonId },
      fileUrl,
      submittedAt: new Date(),
      attemptsCount: (existing?.attemptsCount || 0) + 1,
      status: SubmissionStatus.PENDING,
    });

    return this.submissionRepository.save(submission);
  }

  async findByUser(userId: string): Promise<Submission[]> {
    return this.submissionRepository.find({
      where: { user: { id: userId } },
      relations: ['lesson', 'gradedBy'],
      order: { submittedAt: 'DESC' },
    });
  }

  async findByCourse(courseId: string): Promise<Submission[]> {
    return this.submissionRepository
      .createQueryBuilder('submission')
      .leftJoinAndSelect('submission.user', 'user')
      .leftJoinAndSelect('submission.lesson', 'lesson')
      .where('lesson.courseId = :courseId', { courseId })
      .orderBy('submission.submittedAt', 'DESC')
      .getMany();
  }

  async grade(
    submissionId: string,
    score: number,
    feedback: string,
    gradedById: string,
  ): Promise<Submission> {
    const submission = await this.submissionRepository.findOne({
      where: { id: submissionId },
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    submission.score = score;
    submission.feedback = feedback;
    submission.status = SubmissionStatus.GRADED;
    submission.gradedAt = new Date();

    await this.submissionRepository.update(submissionId, {
      score,
      feedback,
      gradedBy: { id: gradedById } as any,
      gradedAt: submission.gradedAt,
      status: SubmissionStatus.GRADED,
    });

    return this.submissionRepository.save(submission);
  }

  async findOne(id: string): Promise<Submission> {
    const submission = await this.submissionRepository.findOne({
      where: { id },
      relations: ['user', 'lesson', 'gradedBy'],
    });

    if (!submission) {
      throw new NotFoundException('Submission not found');
    }

    return submission;
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.submissionRepository.softDelete(id);
  }
}
