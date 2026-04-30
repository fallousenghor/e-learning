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
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
let EmailService = EmailService_1 = class EmailService {
    configService;
    logger = new common_1.Logger(EmailService_1.name);
    apiKey;
    fromEmail;
    isDev;
    constructor(configService) {
        this.configService = configService;
        this.apiKey = this.configService.get('email.apiKey') || '';
        this.fromEmail =
            this.configService.get('email.from') || 'noreply@xamxamelite.sn';
        this.isDev = this.configService.get('nodeEnv') === 'development';
    }
    async send(template) {
        if (this.isDev || !this.apiKey) {
            this.logger.log(`[EMAIL DEV] To: ${template.to} | Subject: ${template.subject}`);
            this.logger.debug(`[EMAIL BODY] ${template.html}`);
            return;
        }
        try {
            this.logger.log(`[EMAIL SENT] To: ${template.to} | Subject: ${template.subject}`);
        }
        catch (error) {
            this.logger.error(`[EMAIL FAILED] ${error.message}`);
            throw error;
        }
    }
    generatePasswordResetTemplate(resetLink, userName) {
        return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d4900a;">Réinitialisation de votre mot de passe</h2>
        <p>Bonjour ${userName},</p>
        <p>Vous avez demandé la réinitialisation de votre mot de passe sur XAM XAM Elite.</p>
        <p>Cliquez sur le lien ci-dessous pour créer un nouveau mot de passe :</p>
        <a href="${resetLink}" style="display: inline-block; background: #d4900a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 16px 0;">
          Réinitialiser mon mot de passe
        </a>
        <p>Ce lien expirera dans 1 heure.</p>
        <p>Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #eee;" />
        <p style="color: #666; font-size: 12px;">XAM XAM Elite - Plateforme de formation accélérée</p>
      </div>
    `;
    }
    generateWelcomeTemplate(userName) {
        return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d4900a;">Bienvenue sur XAM XAM Elite ! 🎉</h2>
        <p>Bonjour ${userName},</p>
        <p>Nous sommes ravis de vous accueillir sur notre plateforme de formation.</p>
        <p>Vous pouvez dès maintenant accéder à vos cours et commencer votre parcours de formation.</p>
        <a href="https://xamxamelite.sn/auth/login" style="display: inline-block; background: #d4900a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 16px 0;">
          Accéder à mon espace
        </a>
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #eee;" />
        <p style="color: #666; font-size: 12px;">XAM XAM Elite - Plateforme de formation accélérée</p>
      </div>
    `;
    }
    generateEnrollmentConfirmationTemplate(userName, domainName) {
        return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d4900a;">Inscription confirmée ! 🎓</h2>
        <p>Bonjour ${userName},</p>
        <p>Votre inscription à la formation <strong>${domainName}</strong> a été confirmée.</p>
        <p>Connectez-vous à votre espace pour commencer votre formation.</p>
        <a href="https://xamxamelite.sn/student/dashboard" style="display: inline-block; background: #d4900a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 16px 0;">
          Commencer ma formation
        </a>
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #eee;" />
        <p style="color: #666; font-size: 12px;">XAM XAM Elite - Plateforme de formation accélérée</p>
      </div>
    `;
    }
    generateAssignmentGradedTemplate(userName, courseName, score, feedback) {
        return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d4900a;">Devoir corrigé 📝</h2>
        <p>Bonjour ${userName},</p>
        <p>Votre devoir pour le cours <strong>${courseName}</strong> a été corrigé.</p>
        <p><strong>Note : ${score}/100</strong></p>
        ${feedback ? `<p><strong>Commentaire du formateur :</strong> ${feedback}</p>` : ''}
        <a href="https://xamxamelite.sn/student/courses" style="display: inline-block; background: #d4900a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 16px 0;">
          Voir mes devoirs
        </a>
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #eee;" />
        <p style="color: #666; font-size: 12px;">XAM XAM Elite - Plateforme de formation accélérée</p>
      </div>
    `;
    }
    generateCertificateTemplate(userName, domainName, certificateUrl) {
        return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d4900a;">Félicitations ! 🏆</h2>
        <p>Bonjour ${userName},</p>
        <p>Vous avez obtenu votre certificat pour la formation <strong>${domainName}</strong>.</p>
        <p>Votre certificat est prêt à être téléchargé.</p>
        <a href="${certificateUrl}" style="display: inline-block; background: #d4900a; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; margin: 16px 0;">
          Télécharger mon certificat
        </a>
        <hr style="margin: 24px 0; border: none; border-top: 1px solid #eee;" />
        <p style="color: #666; font-size: 12px;">XAM XAM Elite - Plateforme de formation accélérée</p>
      </div>
    `;
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], EmailService);
//# sourceMappingURL=email.service.js.map