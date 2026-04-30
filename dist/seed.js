"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const typeorm_1 = require("typeorm");
const app_module_1 = require("./src/app.module");
const user_entity_1 = require("./src/database/entities/user.entity");
const domain_entity_1 = require("./src/database/entities/domain.entity");
const course_entity_1 = require("./src/database/entities/course.entity");
const lesson_entity_1 = require("./src/database/entities/lesson.entity");
const enrollment_entity_1 = require("./src/database/entities/enrollment.entity");
const helpers_1 = require("./src/utils/helpers");
const enums_1 = require("./src/utils/enums");
async function ensureUser(userRepository, input) {
    const existing = await userRepository.findOne({ where: { email: input.email } });
    const passwordHash = await (0, helpers_1.hashPassword)(input.password);
    if (existing) {
        await userRepository.update(existing.id, {
            firstName: input.firstName,
            lastName: input.lastName,
            role: input.role,
            status: input.status,
            learningMode: input.learningMode,
            academicLevel: input.academicLevel,
            professionalSector: input.professionalSector,
            emailVerifiedAt: new Date(),
            passwordHash,
        });
        return (await userRepository.findOne({ where: { email: input.email } }));
    }
    const user = userRepository.create({
        email: input.email,
        passwordHash,
        firstName: input.firstName,
        lastName: input.lastName,
        role: input.role,
        status: input.status,
        learningMode: input.learningMode,
        academicLevel: input.academicLevel,
        professionalSector: input.professionalSector,
        emailVerifiedAt: new Date(),
    });
    return userRepository.save(user);
}
async function bootstrap() {
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const dataSource = app.get(typeorm_1.DataSource);
    const userRepository = dataSource.getRepository(user_entity_1.User);
    const domainRepository = dataSource.getRepository(domain_entity_1.Domain);
    const courseRepository = dataSource.getRepository(course_entity_1.Course);
    const lessonRepository = dataSource.getRepository(lesson_entity_1.Lesson);
    const enrollmentRepository = dataSource.getRepository(enrollment_entity_1.Enrollment);
    console.log('🌱 Starting database seeding...');
    const admin = await ensureUser(userRepository, {
        email: 'admin@xamxamelite.sn',
        password: 'Admin123!@#',
        firstName: 'Admin',
        lastName: 'System',
        role: enums_1.UserRole.ADMIN,
        status: enums_1.UserStatus.ACTIVE,
        learningMode: enums_1.LearningMode.ONLINE,
    });
    console.log('✅ Admin ready: admin@xamxamelite.sn / Admin123!@#');
    const formateur = await ensureUser(userRepository, {
        email: 'formateur@xamxamelite.sn',
        password: 'Formateur123!@#',
        firstName: 'Formateur',
        lastName: 'Demo',
        role: enums_1.UserRole.FORMATEUR,
        status: enums_1.UserStatus.ACTIVE,
        learningMode: enums_1.LearningMode.ONLINE,
    });
    console.log('✅ Formateur ready: formateur@xamxamelite.sn / Formateur123!@#');
    const apprenant = await ensureUser(userRepository, {
        email: 'apprenant@xamxamelite.sn',
        password: 'Apprenant123!@#',
        firstName: 'Apprenant',
        lastName: 'Demo',
        role: enums_1.UserRole.APPRENANT,
        status: enums_1.UserStatus.ACTIVE,
        learningMode: enums_1.LearningMode.ONLINE,
        academicLevel: enums_1.AcademicLevel.BAC_PLUS_2,
        professionalSector: enums_1.ProfessionalSector.INFORMATIQUE,
    });
    console.log('✅ Apprenant ready: apprenant@xamxamelite.sn / Apprenant123!@#');
    const domainInputs = [
        {
            name: 'Commerce International',
            slug: 'commerce-international',
            description: 'Maitrisez les techniques du commerce international.',
            durationMonths: 6,
            price: 500000,
            status: enums_1.DomainStatus.ACTIVE,
            availableLearningModes: [enums_1.LearningMode.ONLINE, enums_1.LearningMode.HYBRID],
            prerequisites: 'BAC+2 minimum en commerce ou economie',
            targetAudience: 'Etudiants et professionnels souhaitant travailler dans le commerce international',
            careerOutcomes: 'Importateur, exportateur, agent commercial international',
        },
        {
            name: 'Developpement Web',
            slug: 'developpement-web',
            description: 'Devenez developpeur web full-stack.',
            durationMonths: 6,
            price: 450000,
            status: enums_1.DomainStatus.ACTIVE,
            availableLearningModes: [enums_1.LearningMode.ONLINE, enums_1.LearningMode.HYBRID],
            prerequisites: 'BAC+2 minimum, connaissances de base en informatique',
            targetAudience: 'Etudiants et profils en reconversion professionnelle',
            careerOutcomes: 'Developpeur front-end, back-end, full-stack',
        },
        {
            name: 'Gestion de Projet',
            slug: 'gestion-de-projet',
            description: 'Apprenez a gerer des projets complexes.',
            durationMonths: 6,
            price: 400000,
            status: enums_1.DomainStatus.ACTIVE,
            availableLearningModes: [
                enums_1.LearningMode.ONLINE,
                enums_1.LearningMode.IN_PERSON,
                enums_1.LearningMode.HYBRID,
            ],
            prerequisites: 'BAC+2 minimum',
            targetAudience: 'Chefs de projet junior et coordinateurs',
            careerOutcomes: 'Chef de projet, PMO, consultant',
        },
    ];
    const domains = [];
    for (const input of domainInputs) {
        let domain = await domainRepository.findOne({ where: { slug: input.slug } });
        if (domain) {
            await domainRepository.update(domain.id, input);
            domain = (await domainRepository.findOne({ where: { slug: input.slug } }));
        }
        else {
            domain = await domainRepository.save(domainRepository.create(input));
        }
        domains.push(domain);
        console.log(`✅ Domaine pret: ${domain.name}`);
    }
    if (domains.length > 0) {
        const firstDomain = domains[0];
        const courseInputs = [
            {
                title: 'Fondamentaux du Commerce International',
                description: 'Introduction aux bases du commerce international',
                orderIndex: 1,
                durationHours: 20,
                status: enums_1.CourseStatus.PUBLISHED,
                domain: firstDomain,
                formateur,
            },
            {
                title: 'Techniques Import-Export',
                description: "Maitrisez les techniques d'import-export",
                orderIndex: 2,
                durationHours: 25,
                status: enums_1.CourseStatus.PUBLISHED,
                domain: firstDomain,
                formateur,
            },
        ];
        const createdCourses = [];
        for (const input of courseInputs) {
            let course = await courseRepository.findOne({ where: { title: input.title } });
            if (course) {
                await courseRepository.update(course.id, {
                    description: input.description,
                    orderIndex: input.orderIndex,
                    durationHours: input.durationHours,
                    status: input.status,
                });
                course = (await courseRepository.findOne({ where: { title: input.title } }));
            }
            else {
                course = await courseRepository.save(courseRepository.create(input));
            }
            createdCourses.push(course);
            console.log(`  ✅ Cours pret: ${course.title}`);
        }
        if (createdCourses.length > 0) {
            const firstCourse = createdCourses[0];
            const lessonInputs = [
                {
                    title: 'Acteurs du commerce international',
                    contentType: enums_1.LessonContentType.VIDEO,
                    content: '<p>Dans cette lecon, nous allons decouvrir les principaux acteurs du commerce international.</p>',
                    videoUrl: 'https://example.com/video1',
                    durationMinutes: 45,
                    orderIndex: 1,
                    course: firstCourse,
                },
                {
                    title: 'Regles internationales',
                    contentType: enums_1.LessonContentType.ARTICLE,
                    content: '<p>Les regles internationales regissant le commerce...</p>',
                    durationMinutes: 30,
                    orderIndex: 2,
                    course: firstCourse,
                },
                {
                    title: 'Quiz - Fondamentaux',
                    contentType: enums_1.LessonContentType.QUIZ,
                    durationMinutes: 15,
                    orderIndex: 3,
                    course: firstCourse,
                },
            ];
            for (const input of lessonInputs) {
                const existing = await lessonRepository.findOne({ where: { title: input.title } });
                if (existing) {
                    await lessonRepository.update(existing.id, {
                        contentType: input.contentType,
                        content: input.content,
                        videoUrl: input.videoUrl,
                        durationMinutes: input.durationMinutes,
                        orderIndex: input.orderIndex,
                    });
                }
                else {
                    await lessonRepository.save(lessonRepository.create(input));
                }
                console.log(`    ✅ Lecon prete: ${input.title}`);
            }
        }
        const existingEnrollment = await enrollmentRepository.findOne({
            where: { user: { id: apprenant.id }, domain: { id: firstDomain.id } },
            relations: ['user', 'domain'],
        });
        if (existingEnrollment) {
            await enrollmentRepository.update(existingEnrollment.id, {
                enrollmentType: enums_1.EnrollmentType.ONLINE_ONLY,
                learningMode: enums_1.LearningMode.ONLINE,
                status: enums_1.EnrollmentStatus.ACTIVE,
                paymentStatus: enums_1.PaymentStatus.COMPLETED,
                progress: 15,
            });
        }
        else {
            await enrollmentRepository.save(enrollmentRepository.create({
                user: apprenant,
                domain: firstDomain,
                enrollmentType: enums_1.EnrollmentType.ONLINE_ONLY,
                learningMode: enums_1.LearningMode.ONLINE,
                status: enums_1.EnrollmentStatus.ACTIVE,
                paymentStatus: enums_1.PaymentStatus.COMPLETED,
                progress: 15,
            }));
        }
        console.log(`✅ Inscription prete: ${apprenant.email} -> ${firstDomain.name}`);
    }
    console.log('🔄 Synchronisation des compteurs de domaines...');
    const allDomains = await domainRepository.find();
    let syncedCount = 0;
    for (const domain of allDomains) {
        const activeEnrollments = await enrollmentRepository.count({
            where: { domain: { id: domain.id }, status: enums_1.EnrollmentStatus.ACTIVE },
        });
        if (domain.currentStudents !== activeEnrollments) {
            domain.currentStudents = activeEnrollments;
            await domainRepository.save(domain);
            syncedCount++;
        }
    }
    if (syncedCount > 0) {
        console.log(`✅ ${syncedCount} domaine(s) synchronisé(s)`);
    }
    else {
        console.log('✅ Tous les compteurs sont déjà à jour');
    }
    console.log('\n✅ Database seeding completed.');
    await app.close();
    process.exit(0);
}
bootstrap().catch((err) => {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
});
//# sourceMappingURL=seed.js.map