import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Progress } from '../../database/entities/progress.entity';
import { User } from '../../database/entities/user.entity';
import { Lesson } from '../../database/entities/lesson.entity';

@Injectable()
export class ProgressService {
  constructor(
    @InjectRepository(Progress)
    private progressRepository: Repository<Progress>,
  ) {}

  async trackProgress(userId: string, lessonId: string): Promise<Progress> {
    let progress = await this.progressRepository.findOne({
      where: { user: { id: userId }, lesson: { id: lessonId } },
    });

    if (!progress) {
      progress = this.progressRepository.create({
        user: { id: userId } as User,
        lesson: { id: lessonId } as Lesson,
        views: 0,
        watchTimeMinutes: 0,
      });
    }

    progress.views += 1;
    return this.progressRepository.save(progress);
  }

  async markComplete(userId: string, lessonId: string): Promise<Progress> {
    const progress = await this.progressRepository.findOne({
      where: { user: { id: userId }, lesson: { id: lessonId } },
    });

    if (!progress) {
      throw new NotFoundException('Progress not found');
    }

    progress.completed = true;
    progress.completedAt = new Date();
    return this.progressRepository.save(progress);
  }

  async getUserProgress(
    userId: string,
  ): Promise<{ overall: number; byCourse: any[] }> {
    const progressRecords = await this.progressRepository.find({
      where: { user: { id: userId } },
      relations: ['lesson', 'lesson.course'],
    });

    const total = progressRecords.length;
    const completed = progressRecords.filter((p) => p.completed).length;
    const overall = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byCourse = {};
    for (const p of progressRecords) {
      const courseId = p.lesson?.course?.id || 'unknown';
      if (!byCourse[courseId]) {
        byCourse[courseId] = {
          total: 0,
          completed: 0,
          courseTitle: p.lesson?.course?.title || 'Unknown',
        };
      }
      byCourse[courseId].total++;
      if (p.completed) byCourse[courseId].completed++;
    }

    return {
      overall,
      byCourse: Object.entries(byCourse).map(
        ([courseId, data]: [string, any]) => ({
          courseId,
          ...data,
          progress:
            data.total > 0
              ? Math.round((data.completed / data.total) * 100)
              : 0,
        }),
      ),
    };
  }

  async updateWatchTime(
    userId: string,
    lessonId: string,
    minutes: number,
  ): Promise<void> {
    await this.progressRepository.increment(
      { user: { id: userId }, lesson: { id: lessonId } },
      'watchTimeMinutes',
      minutes,
    );
  }
}
