"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('certificate', () => ({
    templatePath: process.env.CERTIFICATE_TEMPLATE_PATH || 'assets/certificate-template.html',
    issuerName: process.env.CERTIFICATE_ISSUER_NAME || 'XAM XAM Elite',
    issuerTitle: process.env.CERTIFICATE_ISSUER_TITLE || 'Directeur de la Formation',
}));
//# sourceMappingURL=certificate.config.js.map