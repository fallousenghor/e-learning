import { registerAs } from '@nestjs/config';

export default registerAs('certificate', () => ({
  templatePath:
    process.env.CERTIFICATE_TEMPLATE_PATH || 'assets/certificate-template.html',
  issuerName: process.env.CERTIFICATE_ISSUER_NAME || 'XAM XAM Elite',
  issuerTitle:
    process.env.CERTIFICATE_ISSUER_TITLE || 'Directeur de la Formation',
}));
