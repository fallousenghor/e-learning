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
exports.ProgressService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const progress_entity_1 = require("../../database/entities/progress.entity");
let ProgressService = class ProgressService {
    progressRepository;
    constructor(progressRepository) {
        this.progressRepository = progressRepository;
    }
    async trackProgress(userId, lessonId) {
        let progress = await this.progressRepository.findOne({
            where: { user: { id: userId }, lesson: { id: lessonId } },
        });
        if (!progress) {
            progress = this.progressRepository.create({
                user: { id: userId },
                lesson: { id: lessonId },
                views: 0,
                watchTimeMinutes: 0,
            });
        }
        progress.views += 1;
        return this.progressRepository.save(progress);
    }
    async markComplete(userId, lessonId) {
        const progress = await this.progressRepository.findOne({
            where: { user: { id: userId }, lesson: { id: lessonId } },
        });
        if (!progress) {
            throw new common_1.NotFoundException('Progress not found');
        }
        progress.completed = true;
        progress.completedAt = new Date();
        return this.progressRepository.save(progress);
    }
    async getUserProgress(userId) {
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
            if (p.completed)
                byCourse[courseId].completed++;
        }
        return {
            overall,
            byCourse: Object.entries(byCourse).map(([courseId, data]) => ({
                courseId,
                ...data,
                progress: data.total > 0
                    ? Math.round((data.completed / data.total) * 100)
                    : 0,
            })),
        };
    }
    async updateWatchTime(userId, lessonId, minutes) {
        await this.progressRepository.increment({ user: { id: userId }, lesson: { id: lessonId } }, 'watchTimeMinutes', minutes);
    }
};
exports.ProgressService = ProgressService;
exports.ProgressService = ProgressService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(progress_entity_1.Progress)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ProgressService);
//# sourceMappingURL=progress.service.js.map