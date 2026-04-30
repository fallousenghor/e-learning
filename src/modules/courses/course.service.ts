import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from '../../database/entities/course.entity';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';
import { UserRole } from '../../utils/enums';

interface AuthenticatedUser {
  id: string;
  role: UserRole;
}

@Injectable()
export class CourseService {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
  ) {}

  async create(dto: CreateCourseDto, user: AuthenticatedUser): Promise<Course> {
    const formateurId =
      user.role === UserRole.ADMIN ? dto.formateurId : user.id;

    const course = this.courseRepository.create({
      title: dto.title,
      description: dto.description,
      orderIndex: dto.orderIndex,
      durationHours: dto.durationHours,
      status: dto.status,
      domain: { id: dto.domainId },
      ...(formateurId ? { formateur: { id: formateurId } } : {}),
    });
    return this.courseRepository.save(course);
  }

  async findByDomainId(
    domainId: string,
    page = 1,
    limit = 20,
  ): Promise<{ data: Course[]; total: number }> {
    const [data, total] = await this.courseRepository.findAndCount({
      where: { domain: { id: domainId } },
      relations: ['lessons', 'lessons.quiz', 'formateur'],
      order: { orderIndex: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total };
  }

  async findOne(id: string): Promise<Course> {
    const course = await this.courseRepository.findOne({
      where: { id },
      relations: ['domain', 'lessons', 'lessons.quiz', 'formateur'],
    });

    if (!course) {
      throw new NotFoundException('Course not found');
    }

    return course;
  }

  async update(
    id: string,
    dto: UpdateCourseDto,
    user: AuthenticatedUser,
  ): Promise<Course> {
    const course = await this.findOne(id);
    this.assertCanManageCourse(course, user);
    course.title = dto.title ?? course.title;
    course.description = dto.description ?? course.description;
    course.orderIndex = dto.orderIndex ?? course.orderIndex;
    course.durationHours = dto.durationHours ?? course.durationHours;
    course.status = dto.status ?? course.status;
    return this.courseRepository.save(course);
  }

  async remove(id: string, user: AuthenticatedUser): Promise<void> {
    const course = await this.findOne(id);
    this.assertCanManageCourse(course, user);
    await this.courseRepository.softDelete(id);
  }

  private assertCanManageCourse(
    course: Course,
    user: AuthenticatedUser,
  ): void {
    if (user.role === UserRole.ADMIN) {
      return;
    }

    if (course.formateur?.id !== user.id) {
      throw new ForbiddenException(
        'You can only modify courses assigned to you',
      );
    }
  }
}
