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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromoCode = void 0;
const typeorm_1 = require("typeorm");
const class_validator_1 = require("class-validator");
const base_entity_1 = require("./base.entity");
const enums_1 = require("../../utils/enums");
const domain_entity_1 = require("./domain.entity");
const user_entity_1 = require("./user.entity");
let PromoCode = class PromoCode extends base_entity_1.BaseEntityClass {
    code;
    type;
    value;
    minPurchase;
    maxUses;
    usesCount;
    maxUsesPerUser;
    startsAt;
    expiresAt;
    isActive;
    description;
    domain;
    createdBy;
};
exports.PromoCode = PromoCode;
__decorate([
    (0, typeorm_1.Column)({ name: 'code', unique: true }),
    __metadata("design:type", String)
], PromoCode.prototype, "code", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'enum', enum: enums_1.PromoCodeType }),
    (0, class_validator_1.IsEnum)(enums_1.PromoCodeType),
    __metadata("design:type", String)
], PromoCode.prototype, "type", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'value', type: 'decimal', precision: 15, scale: 2 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PromoCode.prototype, "value", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'min_purchase',
        type: 'decimal',
        precision: 15,
        scale: 2,
        nullable: true,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PromoCode.prototype, "minPurchase", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_uses', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], PromoCode.prototype, "maxUses", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'uses_count', default: 0 }),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PromoCode.prototype, "usesCount", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'max_uses_per_user', default: 1 }),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], PromoCode.prototype, "maxUsesPerUser", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'starts_at', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], PromoCode.prototype, "startsAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'expires_at', type: 'timestamp', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Date)
], PromoCode.prototype, "expiresAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ default: true }),
    __metadata("design:type", Boolean)
], PromoCode.prototype, "isActive", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", String)
], PromoCode.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => domain_entity_1.Domain, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'domain_id' }),
    __metadata("design:type", domain_entity_1.Domain)
], PromoCode.prototype, "domain", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, { nullable: true, onDelete: 'SET NULL' }),
    (0, typeorm_1.JoinColumn)({ name: 'created_by_id' }),
    __metadata("design:type", user_entity_1.User)
], PromoCode.prototype, "createdBy", void 0);
exports.PromoCode = PromoCode = __decorate([
    (0, typeorm_1.Entity)('promo_codes')
], PromoCode);
//# sourceMappingURL=promo-code.entity.js.map