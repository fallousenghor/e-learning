"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const payment_entity_1 = require("../../database/entities/payment.entity");
const user_entity_1 = require("../../database/entities/user.entity");
const domain_entity_1 = require("../../database/entities/domain.entity");
const course_entity_1 = require("../../database/entities/course.entity");
const lesson_entity_1 = require("../../database/entities/lesson.entity");
const progress_entity_1 = require("../../database/entities/progress.entity");
const submission_entity_1 = require("../../database/entities/submission.entity");
const certificate_entity_1 = require("../../database/entities/certificate.entity");
const quiz_entity_1 = require("../../database/entities/quiz.entity");
const forum_post_entity_1 = require("../../database/entities/forum-post.entity");
const analytics_service_1 = require("./analytics.service");
const analytics_controller_1 = require("./analytics.controller");
let AnalyticsModule = class AnalyticsModule {
};
exports.AnalyticsModule = AnalyticsModule;
exports.AnalyticsModule = AnalyticsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                enrollment_entity_1.Enrollment,
                payment_entity_1.Payment,
                user_entity_1.User,
                domain_entity_1.Domain,
                course_entity_1.Course,
                lesson_entity_1.Lesson,
                progress_entity_1.Progress,
                submission_entity_1.Submission,
                certificate_entity_1.Certificate,
                quiz_entity_1.Quiz,
                forum_post_entity_1.ForumPost,
            ]),
        ],
        controllers: [analytics_controller_1.AnalyticsController],
        providers: [analytics_service_1.AnalyticsService],
        exports: [analytics_service_1.AnalyticsService],
    })
], AnalyticsModule);
//# sourceMappingURL=analytics.module.js.map