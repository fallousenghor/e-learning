"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const typeorm_1 = require("typeorm");
const app_module_1 = require("./src/app.module");
const user_entity_1 = require("./src/database/entities/user.entity");
const helpers_1 = require("./src/utils/helpers");
const enums_1 = require("./src/utils/enums");
async function cleanDatabase() {
    console.log('🚀 Démarrage du nettoyage de la base de données...');
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const dataSource = app.get(typeorm_1.DataSource);
    try {
        const userRepository = dataSource.getRepository(user_entity_1.User);
        let adminUser = await userRepository.findOne({
            where: {
                role: enums_1.UserRole.ADMIN,
                firstName: 'Fallou',
                lastName: 'Senghor'
            }
        });
        if (!adminUser) {
            adminUser = await userRepository.findOne({
                where: {
                    role: enums_1.UserRole.ADMIN,
                    email: 'admin@xamxamelite.sn'
                }
            });
        }
        if (!adminUser) {
            console.log('👤 Création de l\'admin "Fallou Senghor"...');
            const hashedPassword = await (0, helpers_1.hashPassword)('Admin123!@#');
            adminUser = userRepository.create({
                email: 'fallou.senghor@xamxamelite.sn',
                passwordHash: hashedPassword,
                firstName: 'Fallou',
                lastName: 'Senghor',
                role: enums_1.UserRole.ADMIN,
                status: enums_1.UserStatus.ACTIVE,
                learningMode: enums_1.LearningMode.ONLINE,
            });
            adminUser = await userRepository.save(adminUser);
            console.log('✅ Admin "Fallou Senghor" créé avec succès');
        }
        else {
            console.log(`✅ Admin trouvé: ${adminUser.firstName} ${adminUser.lastName} (${adminUser.email})`);
        }
        console.log('🧹 Suppression des données...');
        await dataSource.query('DELETE FROM "audit_logs"');
        console.log('✅ Audit logs supprimés');
        await dataSource.query('DELETE FROM "support_ticket_messages"');
        console.log('✅ Support ticket messages supprimés');
        await dataSource.query('DELETE FROM "support_tickets"');
        console.log('✅ Support tickets supprimés');
        await dataSource.query('DELETE FROM "promo_codes"');
        console.log('✅ Promo codes supprimés');
        await dataSource.query('DELETE FROM "notifications"');
        console.log('✅ Notifications supprimées');
        await dataSource.query('DELETE FROM "chat_messages"');
        console.log('✅ Chat messages supprimés');
        await dataSource.query('DELETE FROM "forum_replies"');
        console.log('✅ Forum replies supprimées');
        await dataSource.query('DELETE FROM "forum_posts"');
        console.log('✅ Forum posts supprimés');
        await dataSource.query('DELETE FROM "payments"');
        console.log('✅ Payments supprimés');
        await dataSource.query('DELETE FROM "certificates"');
        console.log('✅ Certificates supprimés');
        await dataSource.query('DELETE FROM "submissions"');
        console.log('✅ Submissions supprimées');
        await dataSource.query('DELETE FROM "quiz_attempts"');
        console.log('✅ Quiz attempts supprimés');
        await dataSource.query('DELETE FROM "questions"');
        console.log('✅ Questions supprimées');
        await dataSource.query('DELETE FROM "quizzes"');
        console.log('✅ Quizzes supprimés');
        await dataSource.query('DELETE FROM "progress"');
        console.log('✅ Progress supprimés');
        await dataSource.query('DELETE FROM "enrollments"');
        console.log('✅ Enrollments supprimés');
        await dataSource.query('DELETE FROM "lessons"');
        console.log('✅ Lessons supprimés');
        await dataSource.query('DELETE FROM "courses"');
        console.log('✅ Courses supprimés');
        await dataSource.query('DELETE FROM "sessions"');
        console.log('✅ Sessions supprimés');
        await dataSource.query('DELETE FROM "domains"');
        console.log('✅ Domains supprimés');
        await userRepository.createQueryBuilder()
            .delete()
            .from(user_entity_1.User)
            .where('id != :adminId', { adminId: adminUser.id })
            .execute();
        console.log('✅ Tous les utilisateurs non-admin supprimés');
        console.log('🎉 Nettoyage terminé ! Seule l\'admin "fallou senghor" reste dans la base.');
    }
    catch (error) {
        console.error('❌ Erreur lors du nettoyage:', error);
    }
    finally {
        await app.close();
    }
}
cleanDatabase().catch(console.error);
//# sourceMappingURL=clean-db.js.map