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
exports.EnrollmentService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const domain_entity_1 = require("../../database/entities/domain.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const enums_1 = require("../../utils/enums");
let EnrollmentService = class EnrollmentService {
    enrollmentRepository;
    domainRepository;
    userRepository;
    constructor(enrollmentRepository, domainRepository, userRepository) {
        this.enrollmentRepository = enrollmentRepository;
        this.domainRepository = domainRepository;
        this.userRepository = userRepository;
    }
    countsTowardsCurrentStudents(status) {
        return (status !== enums_1.EnrollmentStatus.CANCELED &&
            status !== enums_1.EnrollmentStatus.DROPPED_OUT);
    }
    async create(userId, dto) {
        const domain = await this.domainRepository.findOne({
            where: { id: dto.domainId },
        });
        if (!domain) {
            throw new common_1.NotFoundException('Domain not found');
        }
        if (domain.status === 'ARCHIVED') {
            throw new common_1.BadRequestException('Cannot enroll in archived domain');
        }
        const user = await this.userRepository.findOne({ where: { id: userId } });
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const existing = await this.enrollmentRepository.findOne({
            where: { user: { id: userId }, domain: { id: dto.domainId } },
        });
        if (existing) {
            throw new common_1.ConflictException('Already enrolled in this domain');
        }
        if (domain.maxStudents) {
            const count = await this.enrollmentRepository.count({
                where: {
                    domain: { id: dto.domainId },
                    status: enums_1.EnrollmentStatus.ACTIVE,
                },
            });
            if (count >= domain.maxStudents) {
                throw new common_1.BadRequestException('Domain is at maximum capacity');
            }
        }
        const enrollment = this.enrollmentRepository.create({
            user: { id: userId },
            domain: { id: dto.domainId },
            enrollmentType: dto.enrollmentType,
            learningMode: dto.learningMode,
            promoCode: dto.promoCode,
            status: enums_1.EnrollmentStatus.PENDING_PAYMENT,
            paymentStatus: enums_1.PaymentStatus.PENDING,
            enrollmentDate: new Date(),
        });
        const saved = await this.enrollmentRepository.save(enrollment);
        if (this.countsTowardsCurrentStudents(saved.status)) {
            await this.domainRepository.increment({ id: dto.domainId }, 'currentStudents', 1);
        }
        return saved;
    }
    async findAll(page = 1, limit = 20, status) {
        const where = {};
        if (status) {
            where.status = status;
        }
        const [enrollments, total] = await this.enrollmentRepository.findAndCount({
            where,
            relations: ['user', 'domain'],
            order: { enrollmentDate: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        return { enrollments, total };
    }
    async findByUser(userId) {
        return this.enrollmentRepository.find({
            where: { user: { id: userId } },
            relations: ['domain', 'domain.formateurs', 'certificates'],
            order: { enrollmentDate: 'DESC' },
        });
    }
    async findOne(id) {
        const enrollment = await this.enrollmentRepository.findOne({
            where: { id },
            relations: ['user', 'domain', 'domain.formateurs', 'certificates'],
        });
        if (!enrollment) {
            throw new common_1.NotFoundException('Enrollment not found');
        }
        return enrollment;
    }
    async update(id, dto) {
        const enrollment = await this.findOne(id);
        const oldStatus = enrollment.status;
        const countedBefore = this.countsTowardsCurrentStudents(oldStatus);
        Object.assign(enrollment, dto);
        const saved = await this.enrollmentRepository.save(enrollment);
        if (dto.status) {
            const countedAfter = this.countsTowardsCurrentStudents(dto.status);
            const becameCounted = countedAfter && !countedBefore;
            const becameUncounted = !countedAfter && countedBefore;
            if (becameCounted) {
                await this.domainRepository.increment({ id: enrollment.domain.id }, 'currentStudents', 1);
            }
            else if (becameUncounted) {
                await this.domainRepository.increment({ id: enrollment.domain.id }, 'currentStudents', -1);
            }
        }
        return saved;
    }
    async remove(id) {
        const enrollment = await this.findOne(id);
        const wasCounted = this.countsTowardsCurrentStudents(enrollment.status);
        await this.enrollmentRepository.softDelete(id);
        if (wasCounted) {
            await this.domainRepository.increment({ id: enrollment.domain.id }, 'currentStudents', -1);
        }
    }
    async findByDomain(domainId) {
        return this.enrollmentRepository.find({
            where: { domain: { id: domainId } },
            relations: ['user'],
            order: { enrollmentDate: 'DESC' },
        });
    }
    async getStats(domainId) {
        const query = this.enrollmentRepository.createQueryBuilder('enrollment');
        if (domainId) {
            query.where('enrollment.domainId = :domainId', { domainId });
        }
        const stats = await query
            .select('COUNT(*)', 'total')
            .addSelect('SUM(CASE WHEN enrollment.status = :active THEN 1 ELSE 0 END)', 'active')
            .addSelect('SUM(CASE WHEN enrollment.status = :completed THEN 1 ELSE 0 END)', 'completed')
            .addSelect('SUM(CASE WHEN enrollment.status = :suspended THEN 1 ELSE 0 END)', 'suspended')
            .addSelect('SUM(CASE WHEN enrollment.status = :canceled THEN 1 ELSE 0 END)', 'canceled')
            .addSelect('SUM(CASE WHEN enrollment.payment_status = :paid THEN 1 ELSE 0 END)', 'paid')
            .addSelect('AVG(enrollment.progress)', 'avgProgress')
            .setParameters({
            active: enums_1.EnrollmentStatus.ACTIVE,
            completed: enums_1.EnrollmentStatus.COMPLETED,
            suspended: enums_1.EnrollmentStatus.SUSPENDED,
            canceled: enums_1.EnrollmentStatus.CANCELED,
            paid: enums_1.PaymentStatus.COMPLETED,
        })
            .getRawOne();
        return stats;
    }
    async syncDomainCurrentStudents() {
        const domains = await this.domainRepository.find();
        let updated = 0;
        for (const domain of domains) {
            const registeredCount = await this.enrollmentRepository.count({
                where: [
                    { domain: { id: domain.id }, status: enums_1.EnrollmentStatus.PENDING_PAYMENT },
                    { domain: { id: domain.id }, status: enums_1.EnrollmentStatus.ACTIVE },
                    { domain: { id: domain.id }, status: enums_1.EnrollmentStatus.COMPLETED },
                    { domain: { id: domain.id }, status: enums_1.EnrollmentStatus.SUSPENDED },
                    { domain: { id: domain.id }, status: enums_1.EnrollmentStatus.GRADUATED },
                ],
            });
            if (domain.currentStudents !== registeredCount) {
                domain.currentStudents = registeredCount;
                await this.domainRepository.save(domain);
                updated++;
            }
        }
        return { updated };
    }
};
exports.EnrollmentService = EnrollmentService;
exports.EnrollmentService = EnrollmentService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __param(1, (0, typeorm_1.InjectRepository)(domain_entity_1.Domain)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], EnrollmentService);
//# sourceMappingURL=enrollment.service.js.map