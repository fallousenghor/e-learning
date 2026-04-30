import { BaseEntityClass } from './base.entity';
import { PromoCodeType } from '../../utils/enums';
import { Domain } from './domain.entity';
import { User } from './user.entity';
export declare class PromoCode extends BaseEntityClass {
    code: string;
    type: PromoCodeType;
    value: number;
    minPurchase: number;
    maxUses: number;
    usesCount: number;
    maxUsesPerUser: number;
    startsAt: Date;
    expiresAt: Date;
    isActive: boolean;
    description: string;
    domain: Domain;
    createdBy: User;
}
