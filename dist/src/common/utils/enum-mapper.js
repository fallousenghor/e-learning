"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EnumMapper = void 0;
const enums_1 = require("../../utils/enums");
class EnumMapper {
    static mapUserRole(backendRole) {
        switch (backendRole) {
            case enums_1.UserRole.ADMIN:
            case 'ADMIN':
                return 'admin';
            case enums_1.UserRole.FORMATEUR:
            case 'FORMATEUR':
                return 'professor';
            case enums_1.UserRole.APPRENANT:
            case 'APPRENANT':
                return 'student';
            case enums_1.UserRole.RESPONSABLE_DOMAINE:
            case 'RESPONSABLE_DOMAINE':
                return 'professor';
            default:
                return 'student';
        }
    }
    static mapUserStatus(backendStatus) {
        switch (backendStatus) {
            case enums_1.UserStatus.ACTIVE:
            case 'ACTIVE':
                return 'active';
            case enums_1.UserStatus.INACTIVE:
            case enums_1.UserStatus.SUSPENDED:
            case 'INACTIVE':
            case 'SUSPENDED':
                return 'inactive';
            case enums_1.UserStatus.GRADUATED:
            case 'GRADUATED':
                return 'active';
            default:
                return 'inactive';
        }
    }
    static generateAvatar(firstName, lastName) {
        if (!firstName && !lastName)
            return '?';
        const first = firstName?.charAt(0)?.toUpperCase() || '';
        const last = lastName?.charAt(0)?.toUpperCase() || '';
        return `${first}${last}`.slice(0, 2);
    }
    static formatFullName(firstName, lastName) {
        const parts = [firstName, lastName].filter(Boolean);
        return parts.join(' ') || 'Unknown';
    }
    static formatDate(date) {
        if (!date)
            return '';
        if (typeof date === 'string')
            return date;
        return new Date(date).toISOString().split('T')[0];
    }
    static generateColorFromId(id) {
        const colors = [
            '#06b6d4',
            '#fbbf24',
            '#3b82f6',
            '#ef4444',
            '#10b981',
            '#f59e0b',
            '#8b5cf6',
            '#ec4899',
        ];
        const hash = id.split('').reduce((h, c) => h + c.charCodeAt(0), 0);
        return colors[hash % colors.length];
    }
}
exports.EnumMapper = EnumMapper;
//# sourceMappingURL=enum-mapper.js.map