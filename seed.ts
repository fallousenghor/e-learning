import { NestFactory } from '@nestjs/core';
import { DataSource, Repository } from 'typeorm';
import { AppModule } from './src/app.module';
import { User } from './src/database/entities/user.entity';
import { Domain } from './src/database/entities/domain.entity';
import { Course } from './src/database/entities/course.entity';
import { Lesson } from './src/database/entities/lesson.entity';
import { Enrollment } from './src/database/entities/enrollment.entity';
import { hashPassword } from './src/utils/helpers';
import {
  AcademicLevel,
  CourseStatus,
  DomainStatus,
  EnrollmentStatus,
  EnrollmentType,
  LearningMode,
  LessonContentType,
  PaymentStatus,
  ProfessionalSector,
  UserRole,
  UserStatus,
} from './src/utils/enums';

type SeedUserInput = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  status: UserStatus;
  learningMode: LearningMode;
  academicLevel?: AcademicLevel;
  professionalSector?: ProfessionalSector;
};

async function ensureUser(
  userRepository: Repository<User>,
  input: SeedUserInput,
): Promise<User> {
  const existing = await userRepository.findOne({ where: { email: input.email } });
  const passwordHash = await hashPassword(input.password);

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

    return (await userRepository.findOne({ where: { email: input.email } })) as User;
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
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  const userRepository = dataSource.getRepository(User);
  const domainRepository = dataSource.getRepository(Domain);
  const courseRepository = dataSource.getRepository(Course);
  const lessonRepository = dataSource.getRepository(Lesson);
  const enrollmentRepository = dataSource.getRepository(Enrollment);

  console.log('🌱 Starting database seeding...');

  const admin = await ensureUser(userRepository, {
    email: 'admin@xamxamelite.sn',
    password: 'Admin123!@#',
    firstName: 'Admin',
    lastName: 'System',
    role: UserRole.ADMIN,
    status: UserStatus.ACTIVE,
    learningMode: LearningMode.ONLINE,
  });
  console.log('✅ Admin ready: admin@xamxamelite.sn / Admin123!@#');

  const formateur = await ensureUser(userRepository, {
    email: 'formateur@xamxamelite.sn',
    password: 'Formateur123!@#',
    firstName: 'Formateur',
    lastName: 'Demo',
    role: UserRole.FORMATEUR,
    status: UserStatus.ACTIVE,
    learningMode: LearningMode.ONLINE,
  });
  console.log('✅ Formateur ready: formateur@xamxamelite.sn / Formateur123!@#');

  const apprenant = await ensureUser(userRepository, {
    email: 'apprenant@xamxamelite.sn',
    password: 'Apprenant123!@#',
    firstName: 'Apprenant',
    lastName: 'Demo',
    role: UserRole.APPRENANT,
    status: UserStatus.ACTIVE,
    learningMode: LearningMode.ONLINE,
    academicLevel: AcademicLevel.BAC_PLUS_2,
    professionalSector: ProfessionalSector.INFORMATIQUE,
  });
  console.log('✅ Apprenant ready: apprenant@xamxamelite.sn / Apprenant123!@#');

  const domainInputs = [
    {
      name: 'Commerce International',
      slug: 'commerce-international',
      description: 'Maitrisez les techniques du commerce international.',
      durationMonths: 6,
      price: 500000,
      status: DomainStatus.ACTIVE,
      availableLearningModes: [LearningMode.ONLINE, LearningMode.HYBRID],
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
      status: DomainStatus.ACTIVE,
      availableLearningModes: [LearningMode.ONLINE, LearningMode.HYBRID],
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
      status: DomainStatus.ACTIVE,
      availableLearningModes: [
        LearningMode.ONLINE,
        LearningMode.IN_PERSON,
        LearningMode.HYBRID,
      ],
      prerequisites: 'BAC+2 minimum',
      targetAudience: 'Chefs de projet junior et coordinateurs',
      careerOutcomes: 'Chef de projet, PMO, consultant',
    },
  ];

  const domains: Domain[] = [];
  for (const input of domainInputs) {
    let domain = await domainRepository.findOne({ where: { slug: input.slug } });

    if (domain) {
      await domainRepository.update(domain.id, input);
      domain = (await domainRepository.findOne({ where: { slug: input.slug } })) as Domain;
    } else {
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
        status: CourseStatus.PUBLISHED,
        domain: firstDomain,
        formateur,
      },
      {
        title: 'Techniques Import-Export',
        description: "Maitrisez les techniques d'import-export",
        orderIndex: 2,
        durationHours: 25,
        status: CourseStatus.PUBLISHED,
        domain: firstDomain,
        formateur,
      },
    ];

    const createdCourses: Course[] = [];
    for (const input of courseInputs) {
      let course = await courseRepository.findOne({ where: { title: input.title } });
      if (course) {
        await courseRepository.update(course.id, {
          description: input.description,
          orderIndex: input.orderIndex,
          durationHours: input.durationHours,
          status: input.status,
        });
        course = (await courseRepository.findOne({ where: { title: input.title } })) as Course;
      } else {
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
          contentType: LessonContentType.VIDEO,
          content: '<p>Dans cette lecon, nous allons decouvrir les principaux acteurs du commerce international.</p>',
          videoUrl: 'https://example.com/video1',
          durationMinutes: 45,
          orderIndex: 1,
          course: firstCourse,
        },
        {
          title: 'Regles internationales',
          contentType: LessonContentType.ARTICLE,
          content: '<p>Les regles internationales regissant le commerce...</p>',
          durationMinutes: 30,
          orderIndex: 2,
          course: firstCourse,
        },
        {
          title: 'Quiz - Fondamentaux',
          contentType: LessonContentType.QUIZ,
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
        } else {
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
        enrollmentType: EnrollmentType.ONLINE_ONLY,
        learningMode: LearningMode.ONLINE,
        status: EnrollmentStatus.ACTIVE,
        paymentStatus: PaymentStatus.COMPLETED,
        progress: 15,
      });
    } else {
      await enrollmentRepository.save(
        enrollmentRepository.create({
          user: apprenant,
          domain: firstDomain,
          enrollmentType: EnrollmentType.ONLINE_ONLY,
          learningMode: LearningMode.ONLINE,
          status: EnrollmentStatus.ACTIVE,
          paymentStatus: PaymentStatus.COMPLETED,
          progress: 15,
        }),
      );
    }

    console.log(`✅ Inscription prete: ${apprenant.email} -> ${firstDomain.name}`);
  }

  // Sync domain currentStudents counts with actual active enrollments
  console.log('🔄 Synchronisation des compteurs de domaines...');
  const allDomains = await domainRepository.find();
  let syncedCount = 0;
  for (const domain of allDomains) {
    const activeEnrollments = await enrollmentRepository.count({
      where: { domain: { id: domain.id }, status: EnrollmentStatus.ACTIVE },
    });
    if (domain.currentStudents !== activeEnrollments) {
      domain.currentStudents = activeEnrollments;
      await domainRepository.save(domain);
      syncedCount++;
    }
  }
  if (syncedCount > 0) {
    console.log(`✅ ${syncedCount} domaine(s) synchronisé(s)`);
  } else {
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
