"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const config_1 = require("@nestjs/config");
exports.default = (0, config_1.registerAs)('wave', () => ({
    apiKey: process.env.WAVE_API_KEY || '',
    webhookSecret: process.env.WAVE_WEBHOOK_SECRET || '',
    baseUrl: process.env.WAVE_BASE_URL || 'https://api.wave.com/v1',
}));
//# sourceMappingURL=wave.config.js.map