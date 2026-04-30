import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PromoCode } from '../../database/entities/promo-code.entity';
import { PromoCodeType } from '../../utils/enums';

export interface CreatePromoCodeDto {
  code: string;
  type: PromoCodeType;
  value: number;
  minPurchase?: number;
  maxUses?: number;
  maxUsesPerUser?: number;
  startsAt?: Date;
  expiresAt?: Date;
  description?: string;
  domainId?: string;
}

export interface UpdatePromoCodeDto {
  value?: number;
  minPurchase?: number;
  maxUses?: number;
  maxUsesPerUser?: number;
  startsAt?: Date;
  expiresAt?: Date;
  isActive?: boolean;
  description?: string;
}

@Injectable()
export class PromoCodeService {
  constructor(
    @InjectRepository(PromoCode)
    private promoCodeRepository: Repository<PromoCode>,
  ) {}

  async create(dto: CreatePromoCodeDto): Promise<PromoCode> {
    const existing = await this.promoCodeRepository.findOne({
      where: { code: dto.code },
    });
    if (existing) {
      throw new BadRequestException('Promo code already exists');
    }

    if (dto.type === PromoCodeType.PERCENTAGE && dto.value > 100) {
      throw new BadRequestException('Percentage discount cannot exceed 100');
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

  async findAll(
    page = 1,
    limit = 20,
    activeOnly = false,
  ): Promise<{ promoCodes: PromoCode[]; total: number }> {
    const where: any = {};
    if (activeOnly) where.isActive = true;

    const [promoCodes, total] = await this.promoCodeRepository.findAndCount({
      where,
      relations: ['domain'],
      order: { created_at: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { promoCodes, total };
  }

  async findOne(id: string): Promise<PromoCode> {
    const promoCode = await this.promoCodeRepository.findOne({
      where: { id },
      relations: ['domain'],
    });

    if (!promoCode) {
      throw new NotFoundException('Promo code not found');
    }

    return promoCode;
  }

  async validate(
    code: string,
    purchaseAmount: number,
    userId?: string,
  ): Promise<{ valid: boolean; discount: number; error?: string }> {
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

    let discount: number;
    if (promoCode.type === PromoCodeType.PERCENTAGE) {
      discount = (purchaseAmount * promoCode.value) / 100;
    } else {
      discount = promoCode.value;
    }

    // Don't allow discount to exceed purchase amount
    discount = Math.min(discount, purchaseAmount);

    return { valid: true, discount };
  }

  async use(code: string): Promise<void> {
    const promoCode = await this.promoCodeRepository.findOne({
      where: { code: code.toUpperCase() },
    });

    if (!promoCode) {
      throw new NotFoundException('Promo code not found');
    }

    await this.promoCodeRepository.update(promoCode.id, {
      usesCount: promoCode.usesCount + 1,
    });
  }

  async update(id: string, dto: UpdatePromoCodeDto): Promise<PromoCode> {
    const promoCode = await this.findOne(id);

    if (
      dto.value &&
      promoCode.type === PromoCodeType.PERCENTAGE &&
      dto.value > 100
    ) {
      throw new BadRequestException('Percentage discount cannot exceed 100');
    }

    Object.assign(promoCode, dto);
    return this.promoCodeRepository.save(promoCode);
  }

  async remove(id: string): Promise<void> {
    const promoCode = await this.findOne(id);
    await this.promoCodeRepository.remove(promoCode);
  }
}
