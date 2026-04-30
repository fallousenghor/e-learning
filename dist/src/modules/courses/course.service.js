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
exports.CourseService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const course_entity_1 = require("../../database/entities/course.entity");
const enums_1 = require("../../utils/enums");
let CourseService = class CourseService {
    courseRepository;
    constructor(courseRepository) {
        this.courseRepository = courseRepository;
    }
    async create(dto, user) {
        const formateurId = user.role === enums_1.UserRole.ADMIN ? dto.formateurId : user.id;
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
    async findByDomainId(domainId, page = 1, limit = 20) {
        const [data, total] = await this.courseRepository.findAndCount({
            where: { domain: { id: domainId } },
            relations: ['lessons', 'lessons.quiz', 'formateur'],
            order: { orderIndex: 'ASC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        return { data, total };
    }
    async findOne(id) {
        const course = await this.courseRepository.findOne({
            where: { id },
            relations: ['domain', 'lessons', 'lessons.quiz', 'formateur'],
        });
        if (!course) {
            throw new common_1.NotFoundException('Course not found');
        }
        return course;
    }
    async update(id, dto, user) {
        const course = await this.findOne(id);
        this.assertCanManageCourse(course, user);
        course.title = dto.title ?? course.title;
        course.description = dto.description ?? course.description;
        course.orderIndex = dto.orderIndex ?? course.orderIndex;
        course.durationHours = dto.durationHours ?? course.durationHours;
        course.status = dto.status ?? course.status;
        return this.courseRepository.save(course);
    }
    async remove(id, user) {
        const course = await this.findOne(id);
        this.assertCanManageCourse(course, user);
        await this.courseRepository.softDelete(id);
    }
    assertCanManageCourse(course, user) {
        if (user.role === enums_1.UserRole.ADMIN) {
            return;
        }
        if (course.formateur?.id !== user.id) {
            throw new common_1.ForbiddenException('You can only modify courses assigned to you');
        }
    }
};
exports.CourseService = CourseService;
exports.CourseService = CourseService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CourseService);
//# sourceMappingURL=course.service.js.map