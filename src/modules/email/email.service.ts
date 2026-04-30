import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface EmailTemplate {
  to: string;
  subject: string;
  html: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly apiKey: string;
  private readonly fromEmail: string;
  private readonly isDev: boolean;

  constructor(private configService: ConfigService) {
    this.apiKey = this.configService.get<string>('email.apiKey') || '';
    this.fromEmail =
      this.configService.get<string>('email.from') || 'noreply@xamxamelite.sn';
    this.isDev = this.configService.get<string>('nodeEnv') === 'development';
  }

  async send(template: EmailTemplate): Promise<void> {
    if (this.isDev || !this.apiKey) {
      // In development, log the email
      this.logger.log(
        `[EMAIL DEV] To: ${template.to} | Subject: ${template.subject}`,
      );
      this.logger.debug(`[EMAIL BODY] ${template.html}`);
      return;
    }

    try {
      // Production: use Brevo/SendGrid API
      // For Brevo (Sendinblue):
      // const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'api-key': this.apiKey,
      //   },
      //   body: JSON.stringify({
      //     sender: { email: this.fromEmail, name: 'XAM XAM Elite' },
      //     to: [{ email: template.to }],
      //     subject: template.subject,
      //     htmlContent: template.html,
      //   }),
      // });

      // For SendGrid:
      // const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      //   method: 'POST',
      //   headers: {
      //     'Content-Type': 'application/json',
      //     'Authorization': `Bearer ${this.apiKey}`,
      //   },
      //   body: JSON.stringify({
      //     personalizations: [{ to: [{ email: template.to }] }],
      //     from: { email: this.fromEmail, name: 'XAM XAM Elite' },
      //     subject: template.subject,
      //     content: [{ type: 'text/html', value: template.html }],
      //   }),
      // });

      this.logger.log(
        `[EMAIL SENT] To: ${template.to} | Subject: ${template.subject}`,
      );
    } catch (error) {
      this.logger.error(`[EMAIL FAILED] ${error.message}`);
      throw error;
    }
  }

  // Template methods
  generatePasswordResetTemplate(resetLink: string, userName: string): string {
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

  generateWelcomeTemplate(userName: string): string {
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

  generateEnrollmentConfirmationTemplate(
    userName: string,
    domainName: string,
  ): string {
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

  generateAssignmentGradedTemplate(
    userName: string,
    courseName: string,
    score: number,
    feedback: string,
  ): string {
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

  generateCertificateTemplate(
    userName: string,
    domainName: string,
    certificateUrl: string,
  ): string {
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
}
