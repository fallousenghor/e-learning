"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hashPassword = hashPassword;
exports.comparePassword = comparePassword;
exports.generateCertificateNumber = generateCertificateNumber;
exports.generateVerificationToken = generateVerificationToken;
exports.paginate = paginate;
const bcrypt = require("bcrypt");
const SALT_ROUNDS = 12;
async function hashPassword(password) {
    return bcrypt.hash(password, SALT_ROUNDS);
}
async function comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
}
function generateCertificateNumber() {
    const prefix = 'XXE';
    const year = new Date().getFullYear();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}-${year}-${random}`;
}
function generateVerificationToken() {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
}
function paginate(items, page, limit, total) {
    return {
        data: items,
        meta: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            hasNextPage: page * limit < total,
            hasPrevPage: page > 1,
        },
    };
}
//# sourceMappingURL=helpers.js.map