import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Certificate } from '../../database/entities/certificate.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { User } from '../../database/entities/user.entity';
import { Domain } from '../../database/entities/domain.entity';
import {
  generateCertificateNumber,
  generateVerificationToken,
} from '../../utils/helpers';
import {
  CertificateType,
  CertificateStatus,
  EnrollmentStatus,
  UserRole,
} from '../../utils/enums';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { NotificationService } from '../notifications/notification.service';
import { NotificationType } from '../../utils/enums';
import { CertificateItemDto } from './dto/certificate-item.dto';
import * as PDFDocument from 'pdfkit';

/**
 * CertificateService — Gère la génération, le téléchargement et la vérification des certificats.
 *
 * PDF Generation: To generate PDFs, install a library:
 * - Option 1: npm install puppeteer (headless browser, large)
 * - Option 2: npm install pdfkit (lightweight, requires custom layout)
 * - Option 3: npm install @react-pdf/renderer (React-based)
 *
 * Implementation example with puppeteer:
 * ```typescript
 * const pdf = await puppeteer.launch();
 * const page = await pdf.newPage();
 * await page.setContent(this.generateCertificateHTML(certificate));
 * const pdfBuffer = await page.pdf({ format: 'A4' });
 * await this.cloudinaryService.upload(pdfBuffer, 'certificates');
 * ```
 */
@Injectable()
export class CertificateService {
  constructor(
    @InjectRepository(Certificate)
    private certificateRepository: Repository<Certificate>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    private cloudinaryService: CloudinaryService,
    private notificationService: NotificationService,
  ) {}

  /**
   * Générer un certificat pour un apprenant ayant terminé sa formation.
   * Vérifie l'éligibilité avant de créer le certificat.
   */
  async generateCertificate(
    userId: string,
    domainId: string,
    enrollmentId: string,
    type: CertificateType = CertificateType.SUCCESS,
  ): Promise<Certificate> {
    // Vérifier l'éligibilité
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id: enrollmentId },
      relations: ['user', 'domain'],
    });

    if (!enrollment) {
      throw new NotFoundException('Inscription introuvable');
    }

    if (
      enrollment.status !== EnrollmentStatus.COMPLETED &&
      enrollment.progress < 100
    ) {
      throw new Error("L'apprenant n'a pas terminé sa formation");
    }

    // Vérifier si un certificat existe déjà
    const existing = await this.certificateRepository.findOne({
      where: { user: { id: userId }, domain: { id: domainId } },
    });

    if (existing) {
      return existing;
    }

    // Créer le certificat
    const certificate = this.certificateRepository.create({
      user: { id: userId },
      domain: { id: domainId },
      enrollment: { id: enrollmentId },
      certificateNumber: generateCertificateNumber(),
      verificationToken: generateVerificationToken(),
      type,
      issuedAt: new Date(),
      status: CertificateStatus.ISSUED,
      finalScore: enrollment.progress,
      internshipValidated: enrollment.internshipValidated,
      projectDefended: enrollment.finalProjectDefended,
    });

    const saved = await this.certificateRepository.save(certificate);

    // Marquer l'inscription comme ayant un certificat
    await this.enrollmentRepository.update(enrollmentId, {
      certificateIssued: true,
    });

    // Notifier l'apprenant
    await this.notificationService.create({
      userId,
      title: '🏆 Certificat disponible !',
      message: `Félicitations ! Votre certificat pour "${enrollment.domain?.name}" est prêt.`,
      type: NotificationType.CERTIFICATE_ISSUED,
      link: `/certificates/${saved.id}`,
    });

    return saved;
  }

  async findByUser(userId: string): Promise<CertificateItemDto[]> {
     const certificates = await this.certificateRepository.find({
       where: { user: { id: userId } },
       relations: ['domain', 'user'],
       order: { issuedAt: 'DESC' },
     });

     return this.mapCertificatesToItems(certificates);
   }

   async findAll(): Promise<CertificateItemDto[]> {
     const certificates = await this.certificateRepository.find({
       relations: ['domain', 'user'],
       order: { issuedAt: 'DESC' },
     });

     return this.mapCertificatesToItems(certificates);
   }

  private mapCertificatesToItems(certificates: Certificate[]): CertificateItemDto[] {
    return certificates.map((cert) => {
       const user = cert.user as User;
       const domain = cert.domain as Domain;
       return {
         id: cert.id,
         student: user.fullName,
         formation: domain.name,
         date: cert.issuedAt.toISOString().split('T')[0],
         score: cert.finalScore ?? 0,
         avatar: user.avatarUrl || user.fullName.substring(0, 2).toUpperCase(),
         certificateNumber: cert.certificateNumber,
         type: cert.type,
         certificateUrl: cert.certificateUrl,
         verificationToken: cert.verificationToken,
       } as CertificateItemDto;
     });
  }

  async verify(token: string): Promise<Certificate | null> {
    return this.certificateRepository.findOne({
      where: { verificationToken: token },
      relations: ['user', 'domain'],
    });
  }

  async findOne(id: string): Promise<Certificate> {
    const cert = await this.certificateRepository.findOne({
      where: { id },
      relations: ['user', 'domain', 'enrollment'],
    });

    if (!cert) {
      throw new NotFoundException('Certificat introuvable');
    }

    return cert;
  }

  async findOneForUser(
    id: string,
    requestingUserId: string,
    requestingUserRole: UserRole,
  ): Promise<Certificate> {
    const cert = await this.findOne(id);

    if (
      requestingUserRole !== UserRole.ADMIN &&
      cert.user?.id !== requestingUserId
    ) {
      throw new ForbiddenException(
        'You are not allowed to access this certificate',
      );
    }

    return cert;
  }

  async previewCertificate(
    id: string,
  ): Promise<{ html: string; fileName: string }> {
    const cert = await this.findOne(id);
    return {
      html: this.generateCertificateHTML(cert),
      fileName: `${cert.certificateNumber || cert.id}.html`,
    };
  }

  async revoke(id: string): Promise<void> {
    await this.certificateRepository.update(id, {
      status: CertificateStatus.REVOKED,
    });
  }

  async downloadCertificate(id: string): Promise<Buffer> {
    const certificate = await this.findOne(id);

    return this.generateCertificatePDF(certificate);
  }

  /**
   * Générer le PDF du certificat avec pdfkit.
   */
  generateCertificatePDF(certificate: Certificate): Buffer {
    const user = certificate.user as any;
    const domain = certificate.domain as any;
    const date = certificate.issuedAt.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const doc = new PDFDocument({
      size: 'A4',
      margin: 50,
    });

    const buffers: Buffer[] = [];
    doc.on('data', buffers.push.bind(buffers));
    doc.on('end', () => {});

    // Border
    doc.rect(30, 30, 535, 742).lineWidth(5).stroke('#d4900a');

    // Title
    doc.fontSize(36).fillColor('#d4900a').text('CERTIFICAT', 0, 80, { align: 'center' });

    // Subtitle
    doc.fontSize(18).fillColor('#333').text('XAM XAM ELITE — Plateforme de Formation Accélérée', 0, 120, { align: 'center' });

    // Awarded to
    doc.fontSize(14).fillColor('#555').text('Décerné à', 0, 160, { align: 'center' });

    // Name
    doc.fontSize(24).fillColor('#000').text(`${user?.firstName || ''} ${user?.lastName || ''}`, 0, 180, { align: 'center' });

    // Description
    doc.fontSize(12).fillColor('#555').text(
      `Pour avoir complété avec succès la formation`,
      0, 220, { align: 'center' }
    );
    doc.fontSize(14).fillColor('#000').text(
      `${domain?.name || 'Formation'}`,
      0, 235, { align: 'center' }
    );
    doc.fontSize(12).fillColor('#555').text(
      `avec un score final de ${certificate.finalScore || 0}%`,
      0, 250, { align: 'center' }
    );

    // Date
    doc.fontSize(12).fillColor('#333').text(`Date : ${date}`, 80, 320);

    // Seal
    doc.circle(450, 340, 30).lineWidth(3).stroke('#d4900a');
    doc.fontSize(10).fillColor('#d4900a').text('SCELLÉ', 430, 335);

    // Signature
    doc.fontSize(12).fillColor('#333').text('Directeur de la Formation', 380, 380);
    doc.text('XAM XAM Elite', 380, 395);

    // Certificate number
    doc.fontSize(8).fillColor('#999').text(
      `N° ${certificate.certificateNumber} — Vérifiable sur xamxamelite.sn/verify/${certificate.verificationToken}`,
      0, 450, { align: 'center' }
    );

    doc.end();

    return Buffer.concat(buffers);
  }

  /**
   * Générer le HTML du certificat (pour rendu PDF ultérieur).
   * Ce HTML peut être converti en PDF avec puppeteer ou pdf-lib.
   */
  generateCertificateHTML(certificate: Certificate): string {
    const user = certificate.user as any;
    const domain = certificate.domain as any;
    const date = certificate.issuedAt.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Certificat — ${user?.firstName || ''} ${user?.lastName || ''}</title>
  <style>
    body { font-family: 'Georgia', serif; margin: 0; padding: 40px; background: #fff; }
    .certificate { border: 10px solid #d4900a; padding: 60px; text-align: center; max-width: 800px; margin: 0 auto; }
    .title { font-size: 48px; color: #d4900a; margin-bottom: 20px; }
    .subtitle { font-size: 24px; color: #333; margin-bottom: 40px; }
    .name { font-size: 36px; color: #000; font-weight: bold; margin: 30px 0; }
    .description { font-size: 18px; color: #555; line-height: 1.6; margin: 20px 0; }
    .footer { display: flex; justify-content: space-between; margin-top: 60px; font-size: 14px; }
    .cert-number { font-size: 12px; color: #999; margin-top: 30px; }
    .seal { width: 80px; height: 80px; border: 3px solid #d4900a; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 14px; color: #d4900a; }
  </style>
</head>
<body>
  <div class="certificate">
    <div class="title">CERTIFICAT</div>
    <div class="subtitle">XAM XAM ELITE — Plateforme de Formation Accélérée</div>
    <div class="description">Décerné à</div>
    <div class="name">${user?.firstName || ''} ${user?.lastName || ''}</div>
    <div class="description">
      Pour avoir complété avec succès la formation<br/>
      <strong>${domain?.name || 'Formation'}</strong><br/>
      avec un score final de <strong>${certificate.finalScore || 0}%</strong>
    </div>
    <div class="footer">
      <div>
        <div>Date : ${date}</div>
      </div>
      <div>
        <div class="seal">SCELLÉ</div>
      </div>
      <div>
        <div>Directeur de la Formation</div>
        <div>XAM XAM Elite</div>
      </div>
    </div>
    <div class="cert-number">
      N° ${certificate.certificateNumber} — Vérifiable sur xamxamelite.sn/verify/${certificate.verificationToken}
    </div>
  </div>
</body>
</html>
    `.trim();
  }
}
