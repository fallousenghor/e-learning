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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CertificateService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const certificate_entity_1 = require("../../database/entities/certificate.entity");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const helpers_1 = require("../../utils/helpers");
const enums_1 = require("../../utils/enums");
const cloudinary_service_1 = require("../cloudinary/cloudinary.service");
const notification_service_1 = require("../notifications/notification.service");
const enums_2 = require("../../utils/enums");
const PDFDocument = require("pdfkit");
let CertificateService = class CertificateService {
    certificateRepository;
    enrollmentRepository;
    cloudinaryService;
    notificationService;
    constructor(certificateRepository, enrollmentRepository, cloudinaryService, notificationService) {
        this.certificateRepository = certificateRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.cloudinaryService = cloudinaryService;
        this.notificationService = notificationService;
    }
    async generateCertificate(userId, domainId, enrollmentId, type = enums_1.CertificateType.SUCCESS) {
        const enrollment = await this.enrollmentRepository.findOne({
            where: { id: enrollmentId },
            relations: ['user', 'domain'],
        });
        if (!enrollment) {
            throw new common_1.NotFoundException('Inscription introuvable');
        }
        if (enrollment.status !== enums_1.EnrollmentStatus.COMPLETED &&
            enrollment.progress < 100) {
            throw new Error("L'apprenant n'a pas terminé sa formation");
        }
        const existing = await this.certificateRepository.findOne({
            where: { user: { id: userId }, domain: { id: domainId } },
        });
        if (existing) {
            return existing;
        }
        const certificate = this.certificateRepository.create({
            user: { id: userId },
            domain: { id: domainId },
            enrollment: { id: enrollmentId },
            certificateNumber: (0, helpers_1.generateCertificateNumber)(),
            verificationToken: (0, helpers_1.generateVerificationToken)(),
            type,
            issuedAt: new Date(),
            status: enums_1.CertificateStatus.ISSUED,
            finalScore: enrollment.progress,
            internshipValidated: enrollment.internshipValidated,
            projectDefended: enrollment.finalProjectDefended,
        });
        const saved = await this.certificateRepository.save(certificate);
        await this.enrollmentRepository.update(enrollmentId, {
            certificateIssued: true,
        });
        await this.notificationService.create({
            userId,
            title: '🏆 Certificat disponible !',
            message: `Félicitations ! Votre certificat pour "${enrollment.domain?.name}" est prêt.`,
            type: enums_2.NotificationType.CERTIFICATE_ISSUED,
            link: `/certificates/${saved.id}`,
        });
        return saved;
    }
    async findByUser(userId) {
        const certificates = await this.certificateRepository.find({
            where: { user: { id: userId } },
            relations: ['domain', 'user'],
            order: { issuedAt: 'DESC' },
        });
        return this.mapCertificatesToItems(certificates);
    }
    async findAll() {
        const certificates = await this.certificateRepository.find({
            relations: ['domain', 'user'],
            order: { issuedAt: 'DESC' },
        });
        return this.mapCertificatesToItems(certificates);
    }
    mapCertificatesToItems(certificates) {
        return certificates.map((cert) => {
            const user = cert.user;
            const domain = cert.domain;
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
            };
        });
    }
    async verify(token) {
        return this.certificateRepository.findOne({
            where: { verificationToken: token },
            relations: ['user', 'domain'],
        });
    }
    async findOne(id) {
        const cert = await this.certificateRepository.findOne({
            where: { id },
            relations: ['user', 'domain', 'enrollment'],
        });
        if (!cert) {
            throw new common_1.NotFoundException('Certificat introuvable');
        }
        return cert;
    }
    async findOneForUser(id, requestingUserId, requestingUserRole) {
        const cert = await this.findOne(id);
        if (requestingUserRole !== enums_1.UserRole.ADMIN &&
            cert.user?.id !== requestingUserId) {
            throw new common_1.ForbiddenException('You are not allowed to access this certificate');
        }
        return cert;
    }
    async previewCertificate(id) {
        const cert = await this.findOne(id);
        return {
            html: this.generateCertificateHTML(cert),
            fileName: `${cert.certificateNumber || cert.id}.html`,
        };
    }
    async revoke(id) {
        await this.certificateRepository.update(id, {
            status: enums_1.CertificateStatus.REVOKED,
        });
    }
    async downloadCertificate(id) {
        const certificate = await this.findOne(id);
        return this.generateCertificatePDF(certificate);
    }
    generateCertificatePDF(certificate) {
        const user = certificate.user;
        const domain = certificate.domain;
        const date = certificate.issuedAt.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50,
        });
        const buffers = [];
        doc.on('data', buffers.push.bind(buffers));
        doc.on('end', () => { });
        doc.rect(30, 30, 535, 742).lineWidth(5).stroke('#d4900a');
        doc.fontSize(36).fillColor('#d4900a').text('CERTIFICAT', 0, 80, { align: 'center' });
        doc.fontSize(18).fillColor('#333').text('XAM XAM ELITE — Plateforme de Formation Accélérée', 0, 120, { align: 'center' });
        doc.fontSize(14).fillColor('#555').text('Décerné à', 0, 160, { align: 'center' });
        doc.fontSize(24).fillColor('#000').text(`${user?.firstName || ''} ${user?.lastName || ''}`, 0, 180, { align: 'center' });
        doc.fontSize(12).fillColor('#555').text(`Pour avoir complété avec succès la formation`, 0, 220, { align: 'center' });
        doc.fontSize(14).fillColor('#000').text(`${domain?.name || 'Formation'}`, 0, 235, { align: 'center' });
        doc.fontSize(12).fillColor('#555').text(`avec un score final de ${certificate.finalScore || 0}%`, 0, 250, { align: 'center' });
        doc.fontSize(12).fillColor('#333').text(`Date : ${date}`, 80, 320);
        doc.circle(450, 340, 30).lineWidth(3).stroke('#d4900a');
        doc.fontSize(10).fillColor('#d4900a').text('SCELLÉ', 430, 335);
        doc.fontSize(12).fillColor('#333').text('Directeur de la Formation', 380, 380);
        doc.text('XAM XAM Elite', 380, 395);
        doc.fontSize(8).fillColor('#999').text(`N° ${certificate.certificateNumber} — Vérifiable sur xamxamelite.sn/verify/${certificate.verificationToken}`, 0, 450, { align: 'center' });
        doc.end();
        return Buffer.concat(buffers);
    }
    generateCertificateHTML(certificate) {
        const user = certificate.user;
        const domain = certificate.domain;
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
};
exports.CertificateService = CertificateService;
exports.CertificateService = CertificateService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(certificate_entity_1.Certificate)),
    __param(1, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        cloudinary_service_1.CloudinaryService,
        notification_service_1.NotificationService])
], CertificateService);
//# sourceMappingURL=certificate.service.js.map