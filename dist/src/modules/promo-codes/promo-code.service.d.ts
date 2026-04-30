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
export declare class PromoCodeService {
    private promoCodeRepository;
    constructor(promoCodeRepository: Repository<PromoCode>);
    create(dto: CreatePromoCodeDto): Promise<PromoCode>;
    findAll(page?: number, limit?: number, activeOnly?: boolean): Promise<{
        promoCodes: PromoCode[];
        total: number;
    }>;
    findOne(id: string): Promise<PromoCode>;
    validate(code: string, purchaseAmount: number, userId?: string): Promise<{
        valid: boolean;
        discount: number;
        error?: string;
    }>;
    use(code: string): Promise<void>;
    update(id: string, dto: UpdatePromoCodeDto): Promise<PromoCode>;
    remove(id: string): Promise<void>;
}
