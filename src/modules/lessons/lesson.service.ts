import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from '../../database/entities/lesson.entity';
import { Course } from '../../database/entities/course.entity';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';
import { LessonStatus, UserRole } from '../../utils/enums';

interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

@Injectable()
export class LessonService {
  constructor(
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
  ) {}

  async create(dto: CreateLessonDto, user: AuthenticatedUser): Promise<Lesson> {
    await this.assertCanManageCourse(dto.courseId, user);

    const status = dto.status ?? LessonStatus.DRAFT;
    const lesson = this.lessonRepository.create({
      title: dto.title,
      contentType: dto.contentType,
      content: dto.content,
      videoUrl: dto.videoUrl,
      liveSessionUrl: dto.liveSessionUrl,
      presentielLocation: dto.presentielLocation,
      durationMinutes: dto.durationMinutes,
      orderIndex: dto.orderIndex,
      unlockAfterLessonId: dto.unlockAfterLessonId,
      isLocked: dto.isLocked,
      status,
      publishedAt:
        status === LessonStatus.PUBLISHED
          ? dto.publishedAt
            ? new Date(dto.publishedAt)
            : new Date()
          : null,
      course: { id: dto.courseId },
    });
    return this.lessonRepository.save(lesson);
  }

  async findByCourseId(
    courseId: string,
    includeDrafts = false,
  ): Promise<Lesson[]> {
    return this.lessonRepository.find({
      where: {
        course: { id: courseId },
        ...(includeDrafts ? {} : { status: LessonStatus.PUBLISHED }),
      },
      order: { orderIndex: 'ASC' },
      relations: ['quiz'],
    });
  }

  async findOne(id: string): Promise<Lesson> {
    const lesson = await this.lessonRepository.findOne({
      where: { id },
      relations: ['course', 'course.formateur', 'quiz', 'quiz.questions'],
    });

    if (!lesson) {
      throw new NotFoundException('Lesson not found');
    }

    return lesson;
  }

  async update(
    id: string,
    dto: UpdateLessonDto,
    user: AuthenticatedUser,
  ): Promise<Lesson> {
    const lesson = await this.findOne(id);
    this.assertCanManageLesson(lesson, user);

    if (dto.courseId && dto.courseId !== lesson.course?.id) {
      await this.assertCanManageCourse(dto.courseId, user);
    }

    lesson.title = dto.title ?? lesson.title;
    lesson.contentType = dto.contentType ?? lesson.contentType;
    lesson.content = dto.content ?? lesson.content;
    lesson.videoUrl = dto.videoUrl ?? lesson.videoUrl;
    lesson.liveSessionUrl = dto.liveSessionUrl ?? lesson.liveSessionUrl;
    lesson.presentielLocation =
      dto.presentielLocation ?? lesson.presentielLocation;
    lesson.durationMinutes = dto.durationMinutes ?? lesson.durationMinutes;
    lesson.orderIndex = dto.orderIndex ?? lesson.orderIndex;
    lesson.isLocked = dto.isLocked ?? lesson.isLocked;
    lesson.unlockAfterLessonId =
      dto.unlockAfterLessonId ?? lesson.unlockAfterLessonId;
    if (dto.status) {
      lesson.status = dto.status;
      if (dto.status === LessonStatus.PUBLISHED && !lesson.publishedAt) {
        lesson.publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : new Date();
      }
      if (dto.status === LessonStatus.DRAFT) {
        lesson.publishedAt = null;
      }
    } else if (dto.publishedAt) {
      lesson.publishedAt = new Date(dto.publishedAt);
    }
    if (dto.courseId) {
      lesson.course = { id: dto.courseId } as Lesson['course'];
    }
    return this.lessonRepository.save(lesson);
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    const lesson = await this.findOne(id);
    this.assertCanManageLesson(lesson, user);
    await this.lessonRepository.softDelete(id);
  }

  async markAsViewed(id: string): Promise<void> {
    await this.lessonRepository.increment({ id }, 'viewCount', 1);
  }

  private assertCanManageLesson(
    lesson: Lesson,
    user: AuthenticatedUser,
  ): void {
    if (user.role === UserRole.ADMIN) {
      return;
    }

    if (lesson.course?.formateur?.id !== user.id) {
      throw new ForbiddenException(
        'You can only modify lessons assigned to your courses',
      );
    }
  }

  private async assertCanManageCourse(
    courseId: string,
    user: AuthenticatedUser,
  ): Promise<void> {
    if (user.role === UserRole.ADMIN) {
      return;
    }

    const course = await this.courseRepository.findOne({
      where: { id: courseId },
      relations: ['formateur'],
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    if (course.formateur?.id === user.id) {
      return;
    }

    throw new ForbiddenException(
      'You can only modify lessons assigned to your courses',
    );
  }
}
