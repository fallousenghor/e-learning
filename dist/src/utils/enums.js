"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketStatus = exports.TicketPriority = exports.PromoCodeType = exports.ProfessionalSector = exports.AcademicLevel = exports.ForumCategory = exports.SessionType = exports.NotificationType = exports.CertificateType = exports.CertificateStatus = exports.SubmissionStatus = exports.PaymentMethod = exports.PaymentStatus = exports.EnrollmentStatus = exports.QuestionType = exports.LessonStatus = exports.LessonContentType = exports.CourseStatus = exports.DomainStatus = exports.EnrollmentType = exports.LearningMode = exports.UserStatus = exports.UserRole = void 0;
var UserRole;
(function (UserRole) {
    UserRole["ADMIN"] = "ADMIN";
    UserRole["FORMATEUR"] = "FORMATEUR";
    UserRole["APPRENANT"] = "APPRENANT";
    UserRole["RESPONSABLE_DOMAINE"] = "RESPONSABLE_DOMAINE";
})(UserRole || (exports.UserRole = UserRole = {}));
var UserStatus;
(function (UserStatus) {
    UserStatus["ACTIVE"] = "ACTIVE";
    UserStatus["INACTIVE"] = "INACTIVE";
    UserStatus["SUSPENDED"] = "SUSPENDED";
    UserStatus["GRADUATED"] = "GRADUATED";
})(UserStatus || (exports.UserStatus = UserStatus = {}));
var LearningMode;
(function (LearningMode) {
    LearningMode["ONLINE"] = "ONLINE";
    LearningMode["IN_PERSON"] = "IN_PERSON";
    LearningMode["HYBRID"] = "HYBRID";
})(LearningMode || (exports.LearningMode = LearningMode = {}));
var EnrollmentType;
(function (EnrollmentType) {
    EnrollmentType["ONLINE_ONLY"] = "ONLINE_ONLY";
    EnrollmentType["IN_PERSON_ONLY"] = "IN_PERSON_ONLY";
    EnrollmentType["HYBRID"] = "HYBRID";
})(EnrollmentType || (exports.EnrollmentType = EnrollmentType = {}));
var DomainStatus;
(function (DomainStatus) {
    DomainStatus["ACTIVE"] = "ACTIVE";
    DomainStatus["ARCHIVED"] = "ARCHIVED";
    DomainStatus["COMING_SOON"] = "COMING_SOON";
    DomainStatus["FULL"] = "FULL";
})(DomainStatus || (exports.DomainStatus = DomainStatus = {}));
var CourseStatus;
(function (CourseStatus) {
    CourseStatus["DRAFT"] = "DRAFT";
    CourseStatus["PUBLISHED"] = "PUBLISHED";
    CourseStatus["ARCHIVED"] = "ARCHIVED";
    CourseStatus["SCHEDULED"] = "SCHEDULED";
})(CourseStatus || (exports.CourseStatus = CourseStatus = {}));
var LessonContentType;
(function (LessonContentType) {
    LessonContentType["VIDEO"] = "VIDEO";
    LessonContentType["ARTICLE"] = "ARTICLE";
    LessonContentType["QUIZ"] = "QUIZ";
    LessonContentType["RESOURCE"] = "RESOURCE";
    LessonContentType["ASSIGNMENT"] = "ASSIGNMENT";
    LessonContentType["LIVE_SESSION"] = "LIVE_SESSION";
    LessonContentType["PRESENTIEL_SESSION"] = "PRESENTIEL_SESSION";
    LessonContentType["STUDY_CASE"] = "STUDY_CASE";
    LessonContentType["INTERNSHIP"] = "INTERNSHIP";
})(LessonContentType || (exports.LessonContentType = LessonContentType = {}));
var LessonStatus;
(function (LessonStatus) {
    LessonStatus["DRAFT"] = "DRAFT";
    LessonStatus["PUBLISHED"] = "PUBLISHED";
})(LessonStatus || (exports.LessonStatus = LessonStatus = {}));
var QuestionType;
(function (QuestionType) {
    QuestionType["MULTIPLE_CHOICE"] = "MULTIPLE_CHOICE";
    QuestionType["TRUE_FALSE"] = "TRUE_FALSE";
    QuestionType["SHORT_TEXT"] = "SHORT_TEXT";
    QuestionType["MATCHING"] = "MATCHING";
    QuestionType["FILE_UPLOAD"] = "FILE_UPLOAD";
    QuestionType["ORAL"] = "ORAL";
})(QuestionType || (exports.QuestionType = QuestionType = {}));
var EnrollmentStatus;
(function (EnrollmentStatus) {
    EnrollmentStatus["PENDING_PAYMENT"] = "PENDING_PAYMENT";
    EnrollmentStatus["ACTIVE"] = "ACTIVE";
    EnrollmentStatus["COMPLETED"] = "COMPLETED";
    EnrollmentStatus["SUSPENDED"] = "SUSPENDED";
    EnrollmentStatus["CANCELED"] = "CANCELED";
    EnrollmentStatus["GRADUATED"] = "GRADUATED";
    EnrollmentStatus["DROPPED_OUT"] = "DROPPED_OUT";
})(EnrollmentStatus || (exports.EnrollmentStatus = EnrollmentStatus = {}));
var PaymentStatus;
(function (PaymentStatus) {
    PaymentStatus["PENDING"] = "PENDING";
    PaymentStatus["COMPLETED"] = "COMPLETED";
    PaymentStatus["FAILED"] = "FAILED";
    PaymentStatus["REFUNDED"] = "REFUNDED";
    PaymentStatus["PARTIAL"] = "PARTIAL";
})(PaymentStatus || (exports.PaymentStatus = PaymentStatus = {}));
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["STRIPE"] = "STRIPE";
    PaymentMethod["WAVE"] = "WAVE";
    PaymentMethod["PAYTECK"] = "PAYTECK";
    PaymentMethod["BANK_TRANSFER"] = "BANK_TRANSFER";
    PaymentMethod["CASH"] = "CASH";
    PaymentMethod["INSTALLMENT"] = "INSTALLMENT";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
var SubmissionStatus;
(function (SubmissionStatus) {
    SubmissionStatus["PENDING"] = "PENDING";
    SubmissionStatus["SUBMITTED"] = "SUBMITTED";
    SubmissionStatus["GRADED"] = "GRADED";
    SubmissionStatus["REJECTED"] = "REJECTED";
    SubmissionStatus["RESUBMIT"] = "RESUBMIT";
    SubmissionStatus["LATE"] = "LATE";
})(SubmissionStatus || (exports.SubmissionStatus = SubmissionStatus = {}));
var CertificateStatus;
(function (CertificateStatus) {
    CertificateStatus["ISSUED"] = "ISSUED";
    CertificateStatus["REVOKED"] = "REVOKED";
    CertificateStatus["PENDING"] = "PENDING";
})(CertificateStatus || (exports.CertificateStatus = CertificateStatus = {}));
var CertificateType;
(function (CertificateType) {
    CertificateType["COMPLETION"] = "COMPLETION";
    CertificateType["SUCCESS"] = "SUCCESS";
    CertificateType["EXCELLENCE"] = "EXCELLENCE";
    CertificateType["INTERNSHIP"] = "INTERNSHIP";
    CertificateType["PARTICIPATION"] = "PARTICIPATION";
})(CertificateType || (exports.CertificateType = CertificateType = {}));
var NotificationType;
(function (NotificationType) {
    NotificationType["COURSE_ENROLLED"] = "COURSE_ENROLLED";
    NotificationType["PAYMENT_COMPLETED"] = "PAYMENT_COMPLETED";
    NotificationType["PAYMENT_REMINDER"] = "PAYMENT_REMINDER";
    NotificationType["ASSIGNMENT_SUBMITTED"] = "ASSIGNMENT_SUBMITTED";
    NotificationType["ASSIGNMENT_GRADED"] = "ASSIGNMENT_GRADED";
    NotificationType["ASSIGNMENT_REJECTED"] = "ASSIGNMENT_REJECTED";
    NotificationType["QUIZ_COMPLETED"] = "QUIZ_COMPLETED";
    NotificationType["QUIZ_FAILED"] = "QUIZ_FAILED";
    NotificationType["DEADLINE_REMINDER"] = "DEADLINE_REMINDER";
    NotificationType["COURSE_ANNOUNCEMENT"] = "COURSE_ANNOUNCEMENT";
    NotificationType["NEW_LESSON_AVAILABLE"] = "NEW_LESSON_AVAILABLE";
    NotificationType["SESSION_SCHEDULED"] = "SESSION_SCHEDULED";
    NotificationType["FORUM_REPLY"] = "FORUM_REPLY";
    NotificationType["FORUM_UPVOTE"] = "FORUM_UPVOTE";
    NotificationType["FORUM_POST_APPROVED"] = "FORUM_POST_APPROVED";
    NotificationType["CHAT_MESSAGE"] = "CHAT_MESSAGE";
    NotificationType["CERTIFICATE_ISSUED"] = "CERTIFICATE_ISSUED";
    NotificationType["CERTIFICATE_READY"] = "CERTIFICATE_READY";
    NotificationType["CERTIFICATE_REVOKED"] = "CERTIFICATE_REVOKED";
    NotificationType["INTERNSHIP_ASSIGNED"] = "INTERNSHIP_ASSIGNED";
    NotificationType["INTERNSHIP_VALIDATED"] = "INTERNSHIP_VALIDATED";
    NotificationType["ACCOUNT_ACTIVATED"] = "ACCOUNT_ACTIVATED";
    NotificationType["ACCOUNT_SUSPENDED"] = "ACCOUNT_SUSPENDED";
    NotificationType["PASSWORD_CHANGED"] = "PASSWORD_CHANGED";
    NotificationType["SYSTEM"] = "SYSTEM";
    NotificationType["WEEKLY_PROGRESS_REPORT"] = "WEEKLY_PROGRESS_REPORT";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
var SessionType;
(function (SessionType) {
    SessionType["WEBINAIRE"] = "WEBINAIRE";
    SessionType["PRESENTIEL"] = "PRESENTIEL";
    SessionType["SOUTENANCE"] = "SOUTENANCE";
    SessionType["TUTORAT"] = "TUTORAT";
})(SessionType || (exports.SessionType = SessionType = {}));
var ForumCategory;
(function (ForumCategory) {
    ForumCategory["GENERAL"] = "GENERAL";
    ForumCategory["COURSE_HELP"] = "COURSE_HELP";
    ForumCategory["CAREER"] = "CAREER";
    ForumCategory["STAGE"] = "STAGE";
    ForumCategory["TECHNICAL"] = "TECHNICAL";
    ForumCategory["OFF_TOPIC"] = "OFF_TOPIC";
})(ForumCategory || (exports.ForumCategory = ForumCategory = {}));
var AcademicLevel;
(function (AcademicLevel) {
    AcademicLevel["BAC"] = "BAC";
    AcademicLevel["BAC_PLUS_1"] = "BAC+1";
    AcademicLevel["BAC_PLUS_2"] = "BAC+2";
    AcademicLevel["BAC_PLUS_3"] = "BAC+3";
    AcademicLevel["BAC_PLUS_4"] = "BAC+4";
    AcademicLevel["BAC_PLUS_5"] = "BAC+5";
    AcademicLevel["MASTER"] = "MASTER";
    AcademicLevel["DOCTORATE"] = "DOCTORATE";
    AcademicLevel["OTHER"] = "OTHER";
})(AcademicLevel || (exports.AcademicLevel = AcademicLevel = {}));
var ProfessionalSector;
(function (ProfessionalSector) {
    ProfessionalSector["COMMERCE"] = "COMMERCE";
    ProfessionalSector["INFORMATIQUE"] = "INFORMATIQUE";
    ProfessionalSector["FINANCE"] = "FINANCE";
    ProfessionalSector["MARKETING"] = "MARKETING";
    ProfessionalSector["LOGISTIQUE"] = "LOGISTIQUE";
    ProfessionalSector["RESSOURCES_HUMAINES"] = "RH";
    ProfessionalSector["INDUSTRIE"] = "INDUSTRIE";
    ProfessionalSector["SANTE"] = "SANTE";
    ProfessionalSector["EDUCATION"] = "EDUCATION";
    ProfessionalSector["AUTRE"] = "AUTRE";
})(ProfessionalSector || (exports.ProfessionalSector = ProfessionalSector = {}));
var PromoCodeType;
(function (PromoCodeType) {
    PromoCodeType["PERCENTAGE"] = "PERCENTAGE";
    PromoCodeType["FIXED"] = "FIXED";
})(PromoCodeType || (exports.PromoCodeType = PromoCodeType = {}));
var TicketPriority;
(function (TicketPriority) {
    TicketPriority["LOW"] = "LOW";
    TicketPriority["MEDIUM"] = "MEDIUM";
    TicketPriority["HIGH"] = "HIGH";
    TicketPriority["URGENT"] = "URGENT";
})(TicketPriority || (exports.TicketPriority = TicketPriority = {}));
var TicketStatus;
(function (TicketStatus) {
    TicketStatus["OPEN"] = "OPEN";
    TicketStatus["IN_PROGRESS"] = "IN_PROGRESS";
    TicketStatus["RESOLVED"] = "RESOLVED";
    TicketStatus["CLOSED"] = "CLOSED";
})(TicketStatus || (exports.TicketStatus = TicketStatus = {}));
//# sourceMappingURL=enums.js.map