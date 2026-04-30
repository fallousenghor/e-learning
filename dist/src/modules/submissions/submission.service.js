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
exports.SubmissionService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const submission_entity_1 = require("../../database/entities/submission.entity");
const enums_1 = require("../../utils/enums");
let SubmissionService = class SubmissionService {
    submissionRepository;
    constructor(submissionRepository) {
        this.submissionRepository = submissionRepository;
    }
    async create(userId, lessonId, fileUrl) {
        const existing = await this.submissionRepository.findOne({
            where: { user: { id: userId }, lesson: { id: lessonId } },
        });
        if (existing && existing.attemptsCount >= existing.maxAttempts) {
            throw new common_1.NotFoundException('Maximum attempts reached');
        }
        const submission = this.submissionRepository.create({
            user: { id: userId },
            lesson: { id: lessonId },
            fileUrl,
            submittedAt: new Date(),
            attemptsCount: (existing?.attemptsCount || 0) + 1,
            status: enums_1.SubmissionStatus.PENDING,
        });
        return this.submissionRepository.save(submission);
    }
    async findByUser(userId) {
        return this.submissionRepository.find({
            where: { user: { id: userId } },
            relations: ['lesson', 'gradedBy'],
            order: { submittedAt: 'DESC' },
        });
    }
    async findByCourse(courseId) {
        return this.submissionRepository
            .createQueryBuilder('submission')
            .leftJoinAndSelect('submission.user', 'user')
            .leftJoinAndSelect('submission.lesson', 'lesson')
            .where('lesson.courseId = :courseId', { courseId })
            .orderBy('submission.submittedAt', 'DESC')
            .getMany();
    }
    async grade(submissionId, score, feedback, gradedById) {
        const submission = await this.submissionRepository.findOne({
            where: { id: submissionId },
        });
        if (!submission) {
            throw new common_1.NotFoundException('Submission not found');
        }
        submission.score = score;
        submission.feedback = feedback;
        submission.status = enums_1.SubmissionStatus.GRADED;
        submission.gradedAt = new Date();
        await this.submissionRepository.update(submissionId, {
            score,
            feedback,
            gradedBy: { id: gradedById },
            gradedAt: submission.gradedAt,
            status: enums_1.SubmissionStatus.GRADED,
        });
        return this.submissionRepository.save(submission);
    }
    async findOne(id) {
        const submission = await this.submissionRepository.findOne({
            where: { id },
            relations: ['user', 'lesson', 'gradedBy'],
        });
        if (!submission) {
            throw new common_1.NotFoundException('Submission not found');
        }
        return submission;
    }
    async remove(id) {
        await this.findOne(id);
        await this.submissionRepository.softDelete(id);
    }
};
exports.SubmissionService = SubmissionService;
exports.SubmissionService = SubmissionService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(submission_entity_1.Submission)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], SubmissionService);
//# sourceMappingURL=submission.service.js.map