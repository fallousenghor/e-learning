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
exports.PromoCodeService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const promo_code_entity_1 = require("../../database/entities/promo-code.entity");
const enums_1 = require("../../utils/enums");
let PromoCodeService = class PromoCodeService {
    promoCodeRepository;
    constructor(promoCodeRepository) {
        this.promoCodeRepository = promoCodeRepository;
    }
    async create(dto) {
        const existing = await this.promoCodeRepository.findOne({
            where: { code: dto.code },
        });
        if (existing) {
            throw new common_1.BadRequestException('Promo code already exists');
        }
        if (dto.type === enums_1.PromoCodeType.PERCENTAGE && dto.value > 100) {
            throw new common_1.BadRequestException('Percentage discount cannot exceed 100');
        }
        const promoCode = this.promoCodeRepository.create({
            code: dto.code.toUpperCase(),
            type: dto.type,
            value: dto.value,
            minPurchase: dto.minPurchase,
            maxUses: dto.maxUses,
            maxUsesPerUser: dto.maxUsesPerUser ?? 1,
            startsAt: dto.startsAt,
            expiresAt: dto.expiresAt,
            description: dto.description,
            ...(dto.domainId && { domain: { id: dto.domainId } }),
        });
        return this.promoCodeRepository.save(promoCode);
    }
    async findAll(page = 1, limit = 20, activeOnly = false) {
        const where = {};
        if (activeOnly)
            where.isActive = true;
        const [promoCodes, total] = await this.promoCodeRepository.findAndCount({
            where,
            relations: ['domain'],
            order: { created_at: 'DESC' },
            skip: (page - 1) * limit,
            take: limit,
        });
        return { promoCodes, total };
    }
    async findOne(id) {
        const promoCode = await this.promoCodeRepository.findOne({
            where: { id },
            relations: ['domain'],
        });
        if (!promoCode) {
            throw new common_1.NotFoundException('Promo code not found');
        }
        return promoCode;
    }
    async validate(code, purchaseAmount, userId) {
        const promoCode = await this.promoCodeRepository.findOne({
            where: { code: code.toUpperCase() },
        });
        if (!promoCode) {
            return { valid: false, discount: 0, error: 'Invalid promo code' };
        }
        if (!promoCode.isActive) {
            return { valid: false, discount: 0, error: 'Promo code is inactive' };
        }
        const now = new Date();
        if (promoCode.startsAt && now < promoCode.startsAt) {
            return {
                valid: false,
                discount: 0,
                error: 'Promo code has not started yet',
            };
        }
        if (promoCode.expiresAt && now > promoCode.expiresAt) {
            return { valid: false, discount: 0, error: 'Promo code has expired' };
        }
        if (promoCode.maxUses && promoCode.usesCount >= promoCode.maxUses) {
            return {
                valid: false,
                discount: 0,
                error: 'Promo code usage limit reached',
            };
        }
        if (promoCode.minPurchase && purchaseAmount < promoCode.minPurchase) {
            return {
                valid: false,
                discount: 0,
                error: `Minimum purchase of ${promoCode.minPurchase} XOF required`,
            };
        }
        let discount;
        if (promoCode.type === enums_1.PromoCodeType.PERCENTAGE) {
            discount = (purchaseAmount * promoCode.value) / 100;
        }
        else {
            discount = promoCode.value;
        }
        discount = Math.min(discount, purchaseAmount);
        return { valid: true, discount };
    }
    async use(code) {
        const promoCode = await this.promoCodeRepository.findOne({
            where: { code: code.toUpperCase() },
        });
        if (!promoCode) {
            throw new common_1.NotFoundException('Promo code not found');
        }
        await this.promoCodeRepository.update(promoCode.id, {
            usesCount: promoCode.usesCount + 1,
        });
    }
    async update(id, dto) {
        const promoCode = await this.findOne(id);
        if (dto.value &&
            promoCode.type === enums_1.PromoCodeType.PERCENTAGE &&
            dto.value > 100) {
            throw new common_1.BadRequestException('Percentage discount cannot exceed 100');
        }
        Object.assign(promoCode, dto);
        return this.promoCodeRepository.save(promoCode);
    }
    async remove(id) {
        const promoCode = await this.findOne(id);
        await this.promoCodeRepository.remove(promoCode);
    }
};
exports.PromoCodeService = PromoCodeService;
exports.PromoCodeService = PromoCodeService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(promo_code_entity_1.PromoCode)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], PromoCodeService);
//# sourceMappingURL=promo-code.service.js.map