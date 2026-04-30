"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvaluationsModule = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const quiz_attempt_entity_1 = require("../../database/entities/quiz-attempt.entity");
const submission_entity_1 = require("../../database/entities/submission.entity");
const quiz_entity_1 = require("../../database/entities/quiz.entity");
const lesson_entity_1 = require("../../database/entities/lesson.entity");
const course_entity_1 = require("../../database/entities/course.entity");
const domain_entity_1 = require("../../database/entities/domain.entity");
const evaluations_service_1 = require("./evaluations.service");
const evaluations_controller_1 = require("./evaluations.controller");
let EvaluationsModule = class EvaluationsModule {
};
exports.EvaluationsModule = EvaluationsModule;
exports.EvaluationsModule = EvaluationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([
                quiz_attempt_entity_1.QuizAttempt,
                submission_entity_1.Submission,
                quiz_entity_1.Quiz,
                lesson_entity_1.Lesson,
                course_entity_1.Course,
                domain_entity_1.Domain,
            ]),
        ],
        controllers: [evaluations_controller_1.EvaluationsController],
        providers: [evaluations_service_1.EvaluationsService],
        exports: [evaluations_service_1.EvaluationsService],
    })
], EvaluationsModule);
//# sourceMappingURL=evaluations.module.js.map