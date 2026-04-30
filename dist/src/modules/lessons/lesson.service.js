"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LessonService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const lesson_entity_1 = require("../../database/entities/lesson.entity");
const course_entity_1 = require("../../database/entities/course.entity");
const enums_1 = require("../../utils/enums");
let LessonService = class LessonService {
    lessonRepository;
    courseRepository;
    constructor(lessonRepository, courseRepository) {
        this.lessonRepository = lessonRepository;
        this.courseRepository = courseRepository;
    }
    async create(dto, user) {
        await this.assertCanManageCourse(dto.courseId, user);
        const status = dto.status ?? enums_1.LessonStatus.DRAFT;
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
            publishedAt: status === enums_1.LessonStatus.PUBLISHED
                ? dto.publishedAt
                    ? new Date(dto.publishedAt)
                    : new Date()
                : null,
            course: { id: dto.courseId },
        });
        return this.lessonRepository.save(lesson);
    }
    async findByCourseId(courseId, includeDrafts = false) {
        return this.lessonRepository.find({
            where: {
                course: { id: courseId },
                ...(includeDrafts ? {} : { status: enums_1.LessonStatus.PUBLISHED }),
            },
            order: { orderIndex: 'ASC' },
            relations: ['quiz'],
        });
    }
    async findOne(id) {
        const lesson = await this.lessonRepository.findOne({
            where: { id },
            relations: ['course', 'course.formateur', 'quiz', 'quiz.questions'],
        });
        if (!lesson) {
            throw new common_1.NotFoundException('Lesson not found');
        }
        return lesson;
    }
    async update(id, dto, user) {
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
            if (dto.status === enums_1.LessonStatus.PUBLISHED && !lesson.publishedAt) {
                lesson.publishedAt = dto.publishedAt ? new Date(dto.publishedAt) : new Date();
            }
            if (dto.status === enums_1.LessonStatus.DRAFT) {
                lesson.publishedAt = null;
            }
        }
        else if (dto.publishedAt) {
            lesson.publishedAt = new Date(dto.publishedAt);
        }
        if (dto.courseId) {
            lesson.course = { id: dto.courseId };
        }
        return this.lessonRepository.save(lesson);
    }
    async remove(id, user) {
        const lesson = await this.findOne(id);
        this.assertCanManageLesson(lesson, user);
        await this.lessonRepository.softDelete(id);
    }
    async markAsViewed(id) {
        await this.lessonRepository.increment({ id }, 'viewCount', 1);
    }
    assertCanManageLesson(lesson, user) {
        if (user.role === enums_1.UserRole.ADMIN) {
            return;
        }
        if (lesson.course?.formateur?.id !== user.id) {
            throw new common_1.ForbiddenException('You can only modify lessons assigned to your courses');
        }
    }
    async assertCanManageCourse(courseId, user) {
        if (user.role === enums_1.UserRole.ADMIN) {
            return;
        }
        const course = await this.courseRepository.findOne({
            where: { id: courseId },
            relations: ['formateur'],
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        if (course.formateur?.id === user.id) {
            return;
        }
        throw new common_1.ForbiddenException('You can only modify lessons assigned to your courses');
    }
};
exports.LessonService = LessonService;
exports.LessonService = LessonService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lesson_entity_1.Lesson)),
    __param(1, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], LessonService);
//# sourceMappingURL=lesson.service.js.map