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
exports.DomainService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const domain_entity_1 = require("../../database/entities/domain.entity");
let DomainService = class DomainService {
    domainRepository;
    constructor(domainRepository) {
        this.domainRepository = domainRepository;
    }
    async create(dto) {
        const domain = this.domainRepository.create(dto);
        return this.domainRepository.save(domain);
    }
    async findAll(status, page = 1, limit = 20) {
        const queryBuilder = this.domainRepository
            .createQueryBuilder('domain')
            .leftJoinAndSelect('domain.formateurLead', 'formateurLead');
        if (status) {
            queryBuilder.andWhere('domain.status = :status', { status });
        }
        const [data, total] = await queryBuilder
            .skip((page - 1) * limit)
            .take(limit)
            .orderBy('domain.created_at', 'DESC')
            .getManyAndCount();
        return { data, total };
    }
    async findOne(id) {
        const domain = await this.domainRepository.findOne({
            where: { id },
            relations: ['formateurLead', 'formateurs', 'courses'],
        });
        if (!domain) {
            throw new common_1.NotFoundException('Domain not found');
        }
        return domain;
    }
    async findBySlug(slug) {
        const domain = await this.domainRepository.findOne({ where: { slug } });
        if (!domain) {
            throw new common_1.NotFoundException('Domain not found');
        }
        return domain;
    }
    async update(id, dto) {
        const domain = await this.findOne(id);
        Object.assign(domain, dto);
        return this.domainRepository.save(domain);
    }
    async remove(id) {
        await this.findOne(id);
        await this.domainRepository.softDelete(id);
    }
    async count() {
        return this.domainRepository.count();
    }
};
exports.DomainService = DomainService;
exports.DomainService = DomainService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(domain_entity_1.Domain)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], DomainService);
//# sourceMappingURL=domain.service.js.map