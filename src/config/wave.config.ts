import { registerAs } from '@nestjs/config';

export default registerAs('wave', () => ({
  apiKey: process.env.WAVE_API_KEY || '',
  webhookSecret: process.env.WAVE_WEBHOOK_SECRET || '',
  baseUrl: process.env.WAVE_BASE_URL || 'https://api.wave.com/v1',
}));
