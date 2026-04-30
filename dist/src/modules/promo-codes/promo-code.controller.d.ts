import { PromoCodeService, CreatePromoCodeDto, UpdatePromoCodeDto } from './promo-code.service';
export declare class PromoCodeController {
    private readonly promoCodeService;
    constructor(promoCodeService: PromoCodeService);
    findAll(page?: number, limit?: number, activeOnly?: boolean): Promise<{
        promoCodes: import("../../database/entities/promo-code.entity").PromoCode[];
        total: number;
    }>;
    findOne(id: string): Promise<import("../../database/entities/promo-code.entity").PromoCode>;
    create(dto: CreatePromoCodeDto): Promise<import("../../database/entities/promo-code.entity").PromoCode>;
    update(id: string, dto: UpdatePromoCodeDto): Promise<import("../../database/entities/promo-code.entity").PromoCode>;
    remove(id: string): Promise<void>;
    validate(body: {
        code: string;
        purchaseAmount: number;
        userId?: string;
    }): Promise<{
        valid: boolean;
        discount: number;
        error?: string;
    }>;
}
