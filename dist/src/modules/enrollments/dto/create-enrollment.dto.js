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
exports.UpdateEnrollmentDto = exports.CreateEnrollmentDto = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
const enums_1 = require("../../../utils/enums");
class CreateEnrollmentDto {
    domainId;
    enrollmentType;
    learningMode;
    promoCode;
}
exports.CreateEnrollmentDto = CreateEnrollmentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ format: 'uuid' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateEnrollmentDto.prototype, "domainId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: enums_1.EnrollmentType,
        required: false,
        default: enums_1.EnrollmentType.ONLINE_ONLY,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.EnrollmentType),
    __metadata("design:type", String)
], CreateEnrollmentDto.prototype, "enrollmentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: enums_1.LearningMode,
        required: false,
        default: enums_1.LearningMode.ONLINE,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(enums_1.LearningMode),
    __metadata("design:type", String)
], CreateEnrollmentDto.prototype, "learningMode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateEnrollmentDto.prototype, "promoCode", void 0);
class UpdateEnrollmentDto {
    status;
    notes;
    internshipValidated;
    finalProjectDefended;
}
exports.UpdateEnrollmentDto = UpdateEnrollmentDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        enum: [
            'ACTIVE',
            'COMPLETED',
            'SUSPENDED',
            'CANCELED',
            'GRADUATED',
            'DROPPED_OUT',
        ],
        required: false,
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateEnrollmentDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateEnrollmentDto.prototype, "notes", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateEnrollmentDto.prototype, "internshipValidated", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Boolean)
], UpdateEnrollmentDto.prototype, "finalProjectDefended", void 0);
//# sourceMappingURL=create-enrollment.dto.js.map