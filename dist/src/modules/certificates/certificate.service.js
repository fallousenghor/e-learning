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
function escapeHtml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
function buildSealPoints(centerX, centerY, outerRadius, innerRadius, spikes) {
    const points = [];
    const step = Math.PI / spikes;
    for (let index = 0; index < spikes * 2; index += 1) {
        const radius = index % 2 === 0 ? outerRadius : innerRadius;
        const angle = (Math.PI / 2) + (index * step);
        points.push([
            centerX + (Math.cos(angle) * radius),
            centerY - (Math.sin(angle) * radius),
        ]);
    }
    return points;
}
function drawSealBurst(doc, centerX, centerY, outerRadius, innerRadius, spikes, color) {
    const [firstPoint, ...otherPoints] = buildSealPoints(centerX, centerY, outerRadius, innerRadius, spikes);
    doc.save();
    doc.fillColor(color);
    doc.moveTo(firstPoint[0], firstPoint[1]);
    otherPoints.forEach(([x, y]) => {
        doc.lineTo(x, y);
    });
    doc.closePath().fill();
    doc.restore();
}
function drawWavePattern(doc, pageWidth) {
    doc.save();
    doc.strokeColor('#ffffff');
    doc.opacity(0.1);
    for (let index = 0; index < 10; index += 1) {
        doc
            .lineWidth(1.2)
            .ellipse(pageWidth / 2, -150, 310 + (index * 28), 120 + (index * 16))
            .stroke();
    }
    doc.restore();
}
function buildCertificateTemplateData(certificate) {
    const user = certificate.user;
    const domain = certificate.domain;
    const recipientName = user?.fullName?.trim()
        || `${user?.firstName || ''} ${user?.lastName || ''}`.trim()
        || 'Nom Prénom';
    const issuedAt = certificate.issuedAt ?? new Date();
    return {
        recipientName,
        formationName: domain?.name || 'Formation',
        dateLabel: issuedAt.toLocaleDateString('fr-FR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        }),
        issuedYear: issuedAt.getFullYear(),
        score: certificate.finalScore ?? 0,
        certificateNumber: certificate.certificateNumber,
        verificationLabel: `Vérifiable sur xamxamelite.sn/verify/${certificate.verificationToken}`,
    };
}
function buildCertificateTemplateDataFromPayload(payload) {
    const issuedAt = new Date(payload.date);
    const hasValidDate = !Number.isNaN(issuedAt.getTime());
    return {
        recipientName: payload.student,
        formationName: payload.formation,
        dateLabel: hasValidDate
            ? issuedAt.toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
            })
            : payload.date,
        issuedYear: hasValidDate ? issuedAt.getFullYear() : new Date().getFullYear(),
        score: payload.score,
        certificateNumber: payload.certificateNumber || 'CERTIFICAT-LOCAL',
        verificationLabel: 'Document généré au format PDF',
    };
}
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
    async previewCertificateFromPayload(payload) {
        const template = buildCertificateTemplateDataFromPayload(payload);
        return {
            html: this.renderCertificateHtml(template),
            fileName: `${template.certificateNumber}.html`,
        };
    }
    async downloadCertificateFromPayload(payload) {
        const template = buildCertificateTemplateDataFromPayload(payload);
        return this.generateCertificatePdfFromTemplate(template);
    }
    async generateCertificatePDF(certificate) {
        const template = buildCertificateTemplateData(certificate);
        return this.generateCertificatePdfFromTemplate(template);
    }
    generateCertificatePdfFromTemplate(template) {
        const doc = new PDFDocument({
            size: 'A4',
            layout: 'landscape',
            margin: 0,
        });
        const pageWidth = 841.89;
        const pageHeight = 595.28;
        const buffers = [];
        doc.on('data', (chunk) => buffers.push(chunk));
        return new Promise((resolve) => {
            doc.on('end', () => resolve(Buffer.concat(buffers)));
            doc.rect(6, 6, pageWidth - 12, pageHeight - 12).lineWidth(3).stroke('#e3c06b');
            doc.rect(0, 0, pageWidth, pageHeight).fill('#0a2d5f');
            doc.rect(0, pageHeight * 0.36, pageWidth, pageHeight * 0.12).fill('#0c2a53');
            drawWavePattern(doc, pageWidth);
            doc.save();
            doc.fillColor('#ffffff').opacity(0.98);
            doc.ellipse(pageWidth / 2, pageHeight + 174, 544, 304).fill();
            doc.restore();
            doc.save();
            doc.lineWidth(34).strokeColor('#efb039');
            doc.ellipse(pageWidth / 2, pageHeight + 46, 490, 205).stroke();
            doc.lineWidth(13).strokeColor('#f7d487');
            doc.ellipse(pageWidth / 2, pageHeight + 54, 458, 182).stroke();
            doc.restore();
            doc.save();
            doc.fillColor('#f0d595');
            doc.circle(78, 78, 24).fill();
            doc.fillColor('#d9a436');
            doc.circle(78, 86, 16).fill();
            doc.fillColor('#0e3669');
            doc.circle(78, 78, 11).fill();
            doc.restore();
            doc
                .font('Times-Bold')
                .fontSize(19)
                .fillColor('#e9c266')
                .text('XAM XAM ELITE', 22, 112, { width: 165, align: 'center' });
            doc.save();
            doc.rect(pageWidth - 130, 0, 86, 390).fill('#0b4c86');
            doc
                .moveTo(pageWidth - 130, 390)
                .lineTo(pageWidth - 82, 448)
                .lineTo(pageWidth - 44, 390)
                .fill('#0b4c86');
            doc.restore();
            drawSealBurst(doc, pageWidth - 82, 78, 42, 34, 18, '#e2a52b');
            doc.circle(pageWidth - 82, 78, 32).fill('#103e71');
            doc
                .lineWidth(3)
                .strokeColor('#f4d58e')
                .circle(pageWidth - 82, 78, 26)
                .stroke();
            doc
                .font('Times-Bold')
                .fontSize(14)
                .fillColor('#ffffff')
                .text('ANNÉE', pageWidth - 114, 66, {
                width: 64,
                align: 'center',
            })
                .fontSize(10)
                .text(String(template.issuedYear), pageWidth - 112, 84, {
                width: 60,
                align: 'center',
            });
            doc
                .font('Times-Bold')
                .fontSize(52)
                .fillColor('#ffffff')
                .text('CERTIFICAT', 0, 52, { width: pageWidth, align: 'center' });
            doc.save();
            doc.roundedRect((pageWidth / 2) - 127, 158, 254, 48, 24).fill('#0f457c');
            doc
                .lineWidth(4.5)
                .strokeColor('#d8b25f')
                .roundedRect((pageWidth / 2) - 127, 158, 254, 48, 24)
                .stroke();
            doc.restore();
            doc
                .font('Times-Bold')
                .fontSize(23)
                .fillColor('#ffffff')
                .text('DE RÉUSSITE', (pageWidth / 2) - 127, 171, {
                width: 254,
                align: 'center',
            });
            doc
                .font('Times-Bold')
                .fontSize(18)
                .fillColor('#d7b158')
                .text('✦✦✦', 302, 366, { width: 60, align: 'center' })
                .text('✦✦✦', pageWidth - 362, 366, { width: 60, align: 'center' });
            doc
                .font('Times-Bold')
                .fontSize(23)
                .fillColor('#1f2937')
                .text('DÉCERNÉ', 0, 370, { width: pageWidth, align: 'center' })
                .text('FIÈREMENT À', 0, 401, { width: pageWidth, align: 'center' });
            doc
                .font('Times-Italic')
                .fontSize(64)
                .fillColor('#16213f')
                .text(template.recipientName, 0, 438, {
                width: pageWidth,
                align: 'center',
            });
            doc
                .lineWidth(2.2)
                .strokeColor('#d7b158')
                .moveTo(205, 500)
                .lineTo(pageWidth - 205, 500)
                .stroke();
            doc.circle(205, 500, 4.5).fill('#d7b158');
            doc.circle(pageWidth - 205, 500, 4.5).fill('#d7b158');
            doc
                .font('Times-Bold')
                .fontSize(17)
                .fillColor('#111827')
                .text('CE CERTIFICAT ATTESTE DE LA VALIDATION DE LA FORMATION', 90, 514, { width: pageWidth - 180, align: 'center' })
                .text(`${template.formationName.toUpperCase()} DISPENSÉE AU SEIN DE`, 90, 537, {
                width: pageWidth - 180,
                align: 'center',
            })
                .text('NOTRE ÉTABLISSEMENT.', 90, 560, {
                width: pageWidth - 180,
                align: 'center',
            });
            doc
                .font('Helvetica')
                .fontSize(10)
                .fillColor('#64748b')
                .text(`Émis le ${template.dateLabel} • Score final ${template.score}%`, 0, 567, {
                width: pageWidth,
                align: 'center',
            });
            doc
                .font('Times-Italic')
                .fontSize(24)
                .fillColor('#1d3557')
                .text('Signature', 52, 531, { width: 120, align: 'center' })
                .text('Signature', pageWidth - 172, 531, { width: 120, align: 'center' });
            for (let index = 0; index < 8; index += 1) {
                doc.circle(56 + (index * 10), 510, 2.2).fill('#d7b158');
                doc.circle(pageWidth - 126 + (index * 10), 510, 2.2).fill('#d7b158');
            }
            doc
                .lineWidth(1.5)
                .strokeColor('#111827')
                .moveTo(36, 573)
                .lineTo(186, 573)
                .stroke()
                .moveTo(pageWidth - 186, 573)
                .lineTo(pageWidth - 36, 573)
                .stroke();
            doc
                .font('Times-Bold')
                .fontSize(13)
                .fillColor('#111827')
                .text('DIRECTEUR', 36, 527, { width: 150, align: 'center' })
                .text('DIRECTEUR ACADÉMIQUE', pageWidth - 216, 527, {
                width: 210,
                align: 'center',
            });
            doc
                .font('Helvetica')
                .fontSize(8)
                .fillColor('#64748b')
                .text(`N° ${template.certificateNumber}${template.verificationLabel ? ` • ${template.verificationLabel}` : ''}`, 0, pageHeight - 11, { width: pageWidth, align: 'center' });
            doc.end();
        });
    }
    generateCertificateHTML(certificate) {
        const template = buildCertificateTemplateData(certificate);
        return this.renderCertificateHtml(template);
    }
    renderCertificateHtml(template) {
        return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <title>Certificat — ${escapeHtml(template.recipientName)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background:
        radial-gradient(circle at top left, rgba(29, 78, 216, 0.16), transparent 24%),
        linear-gradient(135deg, #edf3ff 0%, #e8effb 100%);
      color: #0f172a;
      font-family: Georgia, serif;
    }
    .sheet {
      position: relative;
      width: min(1180px, 100%);
      aspect-ratio: 1.42;
      overflow: hidden;
      border: 6px solid #e6c06b;
      background: linear-gradient(180deg, #0a2d5f 0%, #0d376e 36%, #0c2a53 36%, #0c2a53 48%, #f8f7f4 48%, #ffffff 100%);
      box-shadow: 0 36px 90px rgba(15, 23, 42, 0.22);
    }
    .sheet::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 6px;
      background: linear-gradient(90deg, #d7b158 0%, #f2d08a 50%, #d7b158 100%);
    }
    .top-waves {
      position: absolute;
      inset: 0 0 auto 0;
      height: 45%;
      background-image:
        radial-gradient(circle at 50% 105%, rgba(255,255,255,0.12), transparent 36%),
        repeating-radial-gradient(circle at 50% -8%, transparent 0 26px, rgba(255,255,255,0.07) 27px 29px);
    }
    .brand {
      position: absolute;
      top: 46px;
      left: 42px;
      color: #e9c266;
      text-align: center;
    }
    .brand-mark {
      width: 58px;
      height: 58px;
      margin: 0 auto 10px;
      border-radius: 50%;
      background:
        radial-gradient(circle at center, #0e3669 0 28%, transparent 30%),
        linear-gradient(180deg, #f5ddb0 0%, #e7b24c 55%, #ba7a17 100%);
      border: 3px solid rgba(255,255,255,0.76);
      box-shadow: inset 0 3px 8px rgba(255,255,255,0.44);
    }
    .brand-name {
      font-size: 19px;
      font-weight: 700;
      letter-spacing: 0.02em;
    }
    .brand-ornament {
      margin-top: 6px;
      font-size: 22px;
      line-height: 1;
    }
    .title {
      position: absolute;
      top: 44px;
      left: 50%;
      transform: translateX(-50%);
      margin: 0;
      color: #ffffff;
      font-size: 84px;
      letter-spacing: 0.04em;
      text-shadow: 0 6px 18px rgba(0,0,0,0.22);
    }
    .subtitle-pill {
      position: absolute;
      top: 176px;
      left: 50%;
      transform: translateX(-50%);
      min-width: 362px;
      padding: 12px 36px;
      border-radius: 999px;
      border: 5px solid #d8b25f;
      background: linear-gradient(180deg, #1b6cb4 0%, #0f457c 100%);
      box-shadow: inset 0 3px 10px rgba(255,255,255,0.18);
      color: #ffffff;
      text-align: center;
      font-size: 33px;
      font-weight: 700;
    }
    .ribbon {
      position: absolute;
      top: 0;
      right: 86px;
      width: 114px;
      height: 454px;
      background:
        repeating-linear-gradient(180deg, rgba(255,255,255,0.07) 0 3px, rgba(0,0,0,0) 3px 8px),
        linear-gradient(180deg, #1d67a8 0%, #0b4c86 100%);
      box-shadow: 0 10px 24px rgba(0,0,0,0.18);
    }
    .ribbon::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: -44px;
      margin: auto;
      width: 0;
      height: 0;
      border-left: 58px solid transparent;
      border-right: 58px solid transparent;
      border-top: 44px solid #0b4c86;
    }
    .year-badge {
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      display: grid;
      place-items: center;
      border-radius: 50%;
      text-align: center;
      color: #fff;
    }
    .year-badge {
      top: 46px;
      width: 96px;
      height: 96px;
      background: linear-gradient(180deg, #184f86 0%, #0b2f57 100%);
      border: 10px solid #e8c57c;
      box-shadow: 0 6px 18px rgba(0,0,0,0.2);
      font-size: 14px;
      font-weight: 700;
      line-height: 1.1;
    }
    .gold-arc {
      position: absolute;
      left: -14%;
      right: -14%;
      top: 282px;
      height: 244px;
      border-top: 46px solid #efb039;
      border-radius: 54% 54% 0 0;
      box-shadow: inset 0 10px 0 rgba(255,255,255,0.18);
    }
    .gold-arc::after {
      content: "";
      position: absolute;
      inset: 16px 3.5% auto 3.5%;
      height: 170px;
      border-top: 18px solid rgba(245, 210, 132, 0.82);
      border-radius: 54% 54% 0 0;
    }
    .white-stage {
      position: absolute;
      left: 50%;
      bottom: -41%;
      transform: translateX(-50%);
      width: 136%;
      height: 88%;
      border-radius: 50%;
      background: radial-gradient(circle at 50% 38%, #ffffff 0%, #f7f4ee 64%, #e5e1d9 100%);
      box-shadow: inset 0 18px 40px rgba(15,23,42,0.08);
    }
    .content {
      position: relative;
      z-index: 2;
      display: grid;
      justify-items: center;
      padding: 324px 90px 74px;
      text-align: center;
    }
    .eyebrow {
      font-size: 22px;
      font-weight: 700;
      color: #1f2937;
      line-height: 1.2;
    }
    .recipient {
      margin: 22px 0 16px;
      font-family: "Snell Roundhand", "Brush Script MT", cursive;
      font-size: 102px;
      line-height: 1;
      color: #16213f;
    }
    .separator {
      position: relative;
      width: min(650px, 72%);
      height: 4px;
      margin: 12px 0 26px;
      border-radius: 999px;
      background: linear-gradient(90deg, #d8b45f 0%, #cba74a 50%, #d8b45f 100%);
    }
    .separator::before,
    .separator::after {
      content: "";
      position: absolute;
      top: 50%;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background: #d7b158;
      transform: translateY(-50%);
    }
    .separator::before { left: -10px; }
    .separator::after { right: -10px; }
    .body-copy {
      max-width: 760px;
      font-size: 22px;
      font-weight: 700;
      line-height: 1.45;
      text-transform: uppercase;
      color: #111827;
    }
    .meta {
      margin-top: 22px;
      font-size: 16px;
      color: #475569;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .signatures {
      position: absolute;
      left: 70px;
      right: 70px;
      bottom: 42px;
      display: flex;
      justify-content: space-between;
      align-items: end;
      color: #111827;
    }
    .signature-dots {
      margin-bottom: 20px;
      color: #d7b158;
      letter-spacing: 6px;
      font-size: 14px;
    }
    .signature {
      position: relative;
      width: 260px;
      text-align: center;
    }
    .signature-name {
      position: absolute;
      top: -34px;
      left: 50%;
      transform: translateX(-50%);
      font-family: "Snell Roundhand", "Brush Script MT", cursive;
      font-size: 30px;
      color: #1d3557;
    }
    .signature-line {
      border-top: 2px solid rgba(17,24,39,0.9);
      padding-top: 10px;
      font-size: 15px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .cert-number {
      position: absolute;
      left: 50%;
      bottom: 18px;
      transform: translateX(-50%);
      font-size: 12px;
      color: #64748b;
      letter-spacing: 0.08em;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="top-waves"></div>
    <div class="brand">
      <div class="brand-mark"></div>
      <div class="brand-name">XAM XAM ELITE</div>
      <div class="brand-ornament">❦</div>
    </div>
    <div class="ribbon">
      <div class="year-badge">ANNÉE<br />${template.issuedYear}</div>
    </div>
    <h1 class="title">CERTIFICAT</h1>
    <div class="subtitle-pill">DE RÉUSSITE</div>
    <div class="gold-arc"></div>
    <div class="white-stage"></div>
    <div class="content">
      <div class="eyebrow">✦✦✦ DÉCERNÉ ✦✦✦<br />FIÈREMENT À</div>
      <div class="recipient">${escapeHtml(template.recipientName)}</div>
      <div class="separator"></div>
      <div class="body-copy">
        Ce certificat atteste de la validation de la formation
        <br />
        ${escapeHtml(template.formationName).toUpperCase()} DISPENSÉE AU SEIN DE
        <br />
        NOTRE ÉTABLISSEMENT.
      </div>
      <div class="meta">Émis le ${escapeHtml(template.dateLabel)} • Score final ${template.score}%</div>
    </div>
    <div class="signatures">
      <div class="signature">
        <div class="signature-dots">●●●●●●●●</div>
        <div class="signature-name">Signature</div>
        <div class="signature-line">Directeur</div>
      </div>
      <div class="signature">
        <div class="signature-dots">●●●●●●●●</div>
        <div class="signature-name">Signature</div>
        <div class="signature-line">Directeur académique</div>
      </div>
    </div>
    <div class="cert-number">N° ${escapeHtml(template.certificateNumber)}${template.verificationLabel ? ` • ${escapeHtml(template.verificationLabel)}` : ''}</div>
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