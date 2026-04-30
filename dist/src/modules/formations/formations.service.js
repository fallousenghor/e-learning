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
exports.FormationsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const domain_entity_1 = require("../../database/entities/domain.entity");
const course_entity_1 = require("../../database/entities/course.entity");
const enums_1 = require("../../utils/enums");
let FormationsService = class FormationsService {
    domainRepository;
    courseRepository;
    constructor(domainRepository, courseRepository) {
        this.domainRepository = domainRepository;
        this.courseRepository = courseRepository;
    }
    async findAll() {
        const domains = await this.domainRepository.find({
            where: { status: enums_1.DomainStatus.ACTIVE },
            relations: [
                'formateurLead',
                'formateurs',
                'courses',
                'courses.lessons',
                'enrollments',
            ],
            order: { created_at: 'DESC' },
        });
        return domains.map((domain) => this.mapToFormationResponseDto(domain));
    }
    async findBySlug(slug) {
        const domain = await this.domainRepository.findOne({
            where: { slug },
            relations: [
                'formateurLead',
                'formateurs',
                'courses',
                'courses.lessons',
                'enrollments',
            ],
        });
        if (!domain) {
            throw new Error('Domain not found');
        }
        return this.mapToFormationResponseDto(domain);
    }
    async create(dto) {
        const { formateurLeadId, formateurIds, ...domainData } = dto;
        const domain = this.domainRepository.create({
            ...domainData,
            status: dto.status ?? enums_1.DomainStatus.ACTIVE,
            availableLearningModes: dto.availableLearningModes ?? [enums_1.LearningMode.ONLINE],
            currentStudents: 0,
            ...(formateurLeadId
                ? { formateurLead: { id: formateurLeadId } }
                : {}),
            ...(formateurIds?.length
                ? { formateurs: formateurIds.map((id) => ({ id })) }
                : {}),
        });
        const saved = await this.domainRepository.save(domain);
        const hydrated = await this.domainRepository.findOne({
            where: { id: saved.id },
            relations: [
                'formateurLead',
                'formateurs',
                'courses',
                'courses.lessons',
                'enrollments',
            ],
        });
        return this.mapToFormationResponseDto((hydrated ?? saved));
    }
    async update(id, dto) {
        const domain = await this.domainRepository.findOne({
            where: { id },
            relations: [
                'formateurLead',
                'formateurs',
                'courses',
                'courses.lessons',
                'enrollments',
            ],
        });
        if (!domain) {
            throw new common_1.NotFoundException('Formation not found');
        }
        Object.assign(domain, dto);
        if (dto.formateurLeadId !== undefined) {
            domain.formateurLead = dto.formateurLeadId
                ? { id: dto.formateurLeadId }
                : null;
        }
        if (dto.formateurIds !== undefined) {
            domain.formateurs = dto.formateurIds.map((id) => ({ id }));
        }
        const saved = await this.domainRepository.save(domain);
        return this.mapToFormationResponseDto(saved);
    }
    async remove(id) {
        const domain = await this.domainRepository.findOne({ where: { id } });
        if (!domain) {
            throw new common_1.NotFoundException('Formation not found');
        }
        await this.domainRepository.remove(domain);
    }
    mapToFormationResponseDto(domain) {
        const totalDurationHours = (domain.courses || [])
            .filter(c => c.status === 'PUBLISHED' || c.status === 'SCHEDULED')
            .reduce((sum, c) => sum + (c.durationHours || 0), 0);
        const durationStr = totalDurationHours > 0
            ? `${Math.round(totalDurationHours)}h`
            : `${domain.durationMonths} mois`;
        const professor = domain.formateurLead
            ? domain.formateurLead.fullName
            : domain.formateurs?.[0]?.fullName || 'Non assigné';
        const category = domain.name.split(' ')[0];
        const modules = (domain.courses || [])
            .filter(course => course.status === 'PUBLISHED' || course.status === 'SCHEDULED')
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((course) => ({
            id: course.id,
            title: course.title,
            lessons: course.lessons?.filter((lesson) => lesson.status === enums_1.LessonStatus.PUBLISHED)
                .length || 0,
            completed: false,
            duration: course.durationHours ? `${course.durationHours}h` : '',
            locked: false,
        }));
        return {
            id: domain.id,
            title: domain.name,
            category,
            professor,
            professorId: domain.formateurLead?.id || domain.formateurs?.[0]?.id,
            students: domain.currentStudents ?? 0,
            duration: durationStr,
            progress: 0,
            status: domain.status === 'ACTIVE' ? 'active' : 'draft',
            description: domain.description || '',
            trainerIds: domain.formateurs?.map((formateur) => formateur.id) || [],
            modules,
        };
    }
};
exports.FormationsService = FormationsService;
exports.FormationsService = FormationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(domain_entity_1.Domain)),
    __param(1, (0, typeorm_1.InjectRepository)(course_entity_1.Course)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], FormationsService);
//# sourceMappingURL=formations.service.js.map