// ============================================================
// USER ROLES
// ============================================================
export enum UserRole {
  ADMIN = 'ADMIN',
  FORMATEUR = 'FORMATEUR',
  APPRENANT = 'APPRENANT',
  RESPONSABLE_DOMAINE = 'RESPONSABLE_DOMAINE', // Chef de projet par spécialité
}

// ============================================================
// USER STATUS
// ============================================================
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE', // Email non vérifié
  SUSPENDED = 'SUSPENDED', // Blocage par admin
  GRADUATED = 'GRADUATED', // Formation terminée avec succès
}

// ============================================================
// LEARNING MODE — Présentiel vs En ligne
// XAM XAM Elite est une école hybride : cette plateforme
// est dédiée aux apprenants qui choisissent l'option EN LIGNE.
// ============================================================
export enum LearningMode {
  ONLINE = 'ONLINE', // Apprenant à distance (cible de la plateforme)
  IN_PERSON = 'IN_PERSON', // Apprenant en présentiel (pour info / stats)
  HYBRID = 'HYBRID', // Mixte : cours en ligne + sessions présentielles
}

// ============================================================
// ENROLLMENT TYPE — Type d'inscription selon le mode
// ============================================================
export enum EnrollmentType {
  ONLINE_ONLY = 'ONLINE_ONLY', // 100% en ligne
  IN_PERSON_ONLY = 'IN_PERSON_ONLY', // 100% présentiel
  HYBRID = 'HYBRID', // Mixte
}

// ============================================================
// DOMAIN / FORMATION STATUS
// ============================================================
export enum DomainStatus {
  ACTIVE = 'ACTIVE',
  ARCHIVED = 'ARCHIVED',
  COMING_SOON = 'COMING_SOON', // Formation annoncée mais pas encore ouverte
  FULL = 'FULL', // Capacité maximale atteinte
}

// ============================================================
// COURSE / MODULE STATUS
// ============================================================
export enum CourseStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
  SCHEDULED = 'SCHEDULED', // Module planifié pour une session future
}

// ============================================================
// LESSON CONTENT TYPE
// ============================================================
export enum LessonContentType {
  VIDEO = 'VIDEO',
  ARTICLE = 'ARTICLE',
  QUIZ = 'QUIZ',
  RESOURCE = 'RESOURCE',
  ASSIGNMENT = 'ASSIGNMENT',
  LIVE_SESSION = 'LIVE_SESSION', // Webinaire / session live (Jitsi/Zoom)
  PRESENTIEL_SESSION = 'PRESENTIEL_SESSION', // Session en présentiel (info calendrier)
  STUDY_CASE = 'STUDY_CASE', // Étude de cas en groupe
  INTERNSHIP = 'INTERNSHIP', // Stage rémunéré intégré
}

export enum LessonStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
}

// ============================================================
// QUESTION TYPE
// ============================================================
export enum QuestionType {
  MULTIPLE_CHOICE = 'MULTIPLE_CHOICE',
  TRUE_FALSE = 'TRUE_FALSE',
  SHORT_TEXT = 'SHORT_TEXT',
  MATCHING = 'MATCHING',
  FILE_UPLOAD = 'FILE_UPLOAD', // Réponse sous forme de fichier
  ORAL = 'ORAL', // Question pour soutenance orale
}

// ============================================================
// ENROLLMENT STATUS
// ============================================================
export enum EnrollmentStatus {
  PENDING_PAYMENT = 'PENDING_PAYMENT', // Inscription en attente de paiement
  ACTIVE = 'ACTIVE',
  COMPLETED = 'COMPLETED',
  SUSPENDED = 'SUSPENDED',
  CANCELED = 'CANCELED',
  GRADUATED = 'GRADUATED', // Stage validé + projet final soutenu
  DROPPED_OUT = 'DROPPED_OUT', // Abandon en cours de formation
}

// ============================================================
// PAYMENT STATUS
// ============================================================
export enum PaymentStatus {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  REFUNDED = 'REFUNDED',
  PARTIAL = 'PARTIAL', // Paiement en plusieurs tranches
}

// ============================================================
// PAYMENT METHOD
// ============================================================
export enum PaymentMethod {
  STRIPE = 'STRIPE',
  WAVE = 'WAVE',
  PAYTECK = 'PAYTECK',
  BANK_TRANSFER = 'BANK_TRANSFER', // Virement bancaire
  CASH = 'CASH', // Paiement en espèces (présentiel)
  INSTALLMENT = 'INSTALLMENT', // Paiement échelonné
}

// ============================================================
// SUBMISSION STATUS
// ============================================================
export enum SubmissionStatus {
  PENDING = 'PENDING',
  SUBMITTED = 'SUBMITTED', // Devoir soumis, en attente de correction
  GRADED = 'GRADED',
  REJECTED = 'REJECTED',
  RESUBMIT = 'RESUBMIT', // Demande de modification / nouvelle tentative
  LATE = 'LATE', // Soumis après la deadline
}

// ============================================================
// CERTIFICATE TYPE & STATUS
// ============================================================
export enum CertificateStatus {
  ISSUED = 'ISSUED',
  REVOKED = 'REVOKED',
  PENDING = 'PENDING', // En attente de validation finale
}

export enum CertificateType {
  COMPLETION = 'COMPLETION', // Attestation de fin de formation
  SUCCESS = 'SUCCESS', // Certificat de réussite (≥ 60%)
  EXCELLENCE = 'EXCELLENCE', // Mention excellente (≥ 85%)
  INTERNSHIP = 'INTERNSHIP', // Attestation de stage validé
  PARTICIPATION = 'PARTICIPATION', // Attestation de participation
}

// ============================================================
// NOTIFICATION TYPE
// ============================================================
export enum NotificationType {
  // Enrollment & Payment
  COURSE_ENROLLED = 'COURSE_ENROLLED',
  PAYMENT_COMPLETED = 'PAYMENT_COMPLETED',
  PAYMENT_REMINDER = 'PAYMENT_REMINDER',

  // Academic
  ASSIGNMENT_SUBMITTED = 'ASSIGNMENT_SUBMITTED',
  ASSIGNMENT_GRADED = 'ASSIGNMENT_GRADED',
  ASSIGNMENT_REJECTED = 'ASSIGNMENT_REJECTED',
  QUIZ_COMPLETED = 'QUIZ_COMPLETED',
  QUIZ_FAILED = 'QUIZ_FAILED',
  DEADLINE_REMINDER = 'DEADLINE_REMINDER',
  COURSE_ANNOUNCEMENT = 'COURSE_ANNOUNCEMENT',
  NEW_LESSON_AVAILABLE = 'NEW_LESSON_AVAILABLE',
  SESSION_SCHEDULED = 'SESSION_SCHEDULED', // Session live ou présentiel

  // Community
  FORUM_REPLY = 'FORUM_REPLY',
  FORUM_UPVOTE = 'FORUM_UPVOTE',
  FORUM_POST_APPROVED = 'FORUM_POST_APPROVED',

  // Messaging
  CHAT_MESSAGE = 'CHAT_MESSAGE',

  // Certification
  CERTIFICATE_ISSUED = 'CERTIFICATE_ISSUED',
  CERTIFICATE_READY = 'CERTIFICATE_READY',
  CERTIFICATE_REVOKED = 'CERTIFICATE_REVOKED',

  // Internship
  INTERNSHIP_ASSIGNED = 'INTERNSHIP_ASSIGNED',
  INTERNSHIP_VALIDATED = 'INTERNSHIP_VALIDATED',

  // System
  ACCOUNT_ACTIVATED = 'ACCOUNT_ACTIVATED',
  ACCOUNT_SUSPENDED = 'ACCOUNT_SUSPENDED',
  PASSWORD_CHANGED = 'PASSWORD_CHANGED',
  SYSTEM = 'SYSTEM',
  WEEKLY_PROGRESS_REPORT = 'WEEKLY_PROGRESS_REPORT',
}

// ============================================================
// SESSION TYPE — For webinaires & sessions présentielles
// ============================================================
export enum SessionType {
  WEBINAIRE = 'WEBINAIRE', // Session live en ligne (Jitsi/Zoom)
  PRESENTIEL = 'PRESENTIEL', // Session physique en salle
  SOUTENANCE = 'SOUTENANCE', // Soutenance de projet final
  TUTORAT = 'TUTORAT', // Session de tutorat individuel
}

// ============================================================
// FORUM POST CATEGORY
// ============================================================
export enum ForumCategory {
  GENERAL = 'GENERAL',
  COURSE_HELP = 'COURSE_HELP', // Aide sur un cours spécifique
  CAREER = 'CAREER', // Orientation professionnelle
  STAGE = 'STAGE', // Discussions sur le stage
  TECHNICAL = 'TECHNICAL', // Questions techniques
  OFF_TOPIC = 'OFF_TOPIC',
}

// ============================================================
// ACADEMIC LEVEL — Niveau d'étude de l'apprenant
// ============================================================
export enum AcademicLevel {
  BAC = 'BAC',
  BAC_PLUS_1 = 'BAC+1',
  BAC_PLUS_2 = 'BAC+2',
  BAC_PLUS_3 = 'BAC+3',
  BAC_PLUS_4 = 'BAC+4',
  BAC_PLUS_5 = 'BAC+5',
  MASTER = 'MASTER',
  DOCTORATE = 'DOCTORATE',
  OTHER = 'OTHER',
}

// ============================================================
// PROFESSIONAL SECTOR — Secteur professionnel
// ============================================================
export enum ProfessionalSector {
  COMMERCE = 'COMMERCE',
  INFORMATIQUE = 'INFORMATIQUE',
  FINANCE = 'FINANCE',
  MARKETING = 'MARKETING',
  LOGISTIQUE = 'LOGISTIQUE',
  RESSOURCES_HUMAINES = 'RH',
  INDUSTRIE = 'INDUSTRIE',
  SANTE = 'SANTE',
  EDUCATION = 'EDUCATION',
  AUTRE = 'AUTRE',
}

// ============================================================
// PROMO CODE TYPE
// ============================================================
export enum PromoCodeType {
  PERCENTAGE = 'PERCENTAGE', // Réduction en %
  FIXED = 'FIXED', // Réduction en montant fixe (XOF)
}

// ============================================================
// SUPPORT TICKET PRIORITY
// ============================================================
export enum TicketPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

// ============================================================
// SUPPORT TICKET STATUS
// ============================================================
export enum TicketStatus {
  OPEN = 'OPEN',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED',
  CLOSED = 'CLOSED',
}
