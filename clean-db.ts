import { NestFactory } from '@nestjs/core';
import { DataSource, Repository } from 'typeorm';
import { AppModule } from './src/app.module';
import { User } from './src/database/entities/user.entity';

import { hashPassword } from './src/utils/helpers';
import { UserRole, UserStatus, LearningMode } from './src/utils/enums';

async function cleanDatabase() {
  console.log('🚀 Démarrage du nettoyage de la base de données...');

  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  try {
    // Trouver l'admin "fallou senghor"
    const userRepository = dataSource.getRepository(User);
    let adminUser = await userRepository.findOne({
      where: {
        role: UserRole.ADMIN,
        firstName: 'Fallou',
        lastName: 'Senghor'
      }
    });

    if (!adminUser) {
      // Essayer avec l'email par défaut admin
      adminUser = await userRepository.findOne({
        where: {
          role: UserRole.ADMIN,
          email: 'admin@xamxamelite.sn'
        }
      });
    }

    if (!adminUser) {
      // Créer l'admin "Fallou Senghor"
      console.log('👤 Création de l\'admin "Fallou Senghor"...');
      const hashedPassword = await hashPassword('Admin123!@#');

      adminUser = userRepository.create({
        email: 'fallou.senghor@xamxamelite.sn',
        passwordHash: hashedPassword,
        firstName: 'Fallou',
        lastName: 'Senghor',
        role: UserRole.ADMIN,
        status: UserStatus.ACTIVE,
        learningMode: LearningMode.ONLINE,
      });

      adminUser = await userRepository.save(adminUser);
      console.log('✅ Admin "Fallou Senghor" créé avec succès');
    } else {
      console.log(`✅ Admin trouvé: ${adminUser.firstName} ${adminUser.lastName} (${adminUser.email})`);
    }

    // Supprimer les données dans l'ordre inverse des dépendances
    console.log('🧹 Suppression des données...');

    // 1. Supprimer les logs d'audit (pas de dépendances)
    await dataSource.query('DELETE FROM "audit_logs"');
    console.log('✅ Audit logs supprimés');

    // 2. Supprimer les messages de tickets de support avant les tickets eux-mêmes
    await dataSource.query('DELETE FROM "support_ticket_messages"');
    console.log('✅ Support ticket messages supprimés');

    // 3. Supprimer les tickets de support
    await dataSource.query('DELETE FROM "support_tickets"');
    console.log('✅ Support tickets supprimés');

    // 4. Supprimer les codes promo
    await dataSource.query('DELETE FROM "promo_codes"');
    console.log('✅ Promo codes supprimés');

    // 4. Supprimer les notifications
    await dataSource.query('DELETE FROM "notifications"');
    console.log('✅ Notifications supprimées');

    // 5. Supprimer les messages de chat
    await dataSource.query('DELETE FROM "chat_messages"');
    console.log('✅ Chat messages supprimés');

    // 6. Supprimer les réponses du forum
    await dataSource.query('DELETE FROM "forum_replies"');
    console.log('✅ Forum replies supprimées');

    // 7. Supprimer les posts du forum
    await dataSource.query('DELETE FROM "forum_posts"');
    console.log('✅ Forum posts supprimés');

    // 8. Supprimer les paiements
    await dataSource.query('DELETE FROM "payments"');
    console.log('✅ Payments supprimés');

    // 9. Supprimer les certificats
    await dataSource.query('DELETE FROM "certificates"');
    console.log('✅ Certificates supprimés');

    // 10. Supprimer les soumissions
    await dataSource.query('DELETE FROM "submissions"');
    console.log('✅ Submissions supprimées');

    // 11. Supprimer les tentatives de quiz
    await dataSource.query('DELETE FROM "quiz_attempts"');
    console.log('✅ Quiz attempts supprimés');

    // 12. Supprimer les questions
    await dataSource.query('DELETE FROM "questions"');
    console.log('✅ Questions supprimées');

    // 13. Supprimer les quiz
    await dataSource.query('DELETE FROM "quizzes"');
    console.log('✅ Quizzes supprimés');

    // 14. Supprimer les progrès
    await dataSource.query('DELETE FROM "progress"');
    console.log('✅ Progress supprimés');

    // 15. Supprimer les inscriptions
    await dataSource.query('DELETE FROM "enrollments"');
    console.log('✅ Enrollments supprimés');

    // 16. Supprimer les leçons
    await dataSource.query('DELETE FROM "lessons"');
    console.log('✅ Lessons supprimés');

    // 17. Supprimer les cours
    await dataSource.query('DELETE FROM "courses"');
    console.log('✅ Courses supprimés');

    // 18. Supprimer les sessions
    await dataSource.query('DELETE FROM "sessions"');
    console.log('✅ Sessions supprimés');

    // 19. Supprimer les domaines/formations
    await dataSource.query('DELETE FROM "domains"');
    console.log('✅ Domains supprimés');

    // 20. Supprimer tous les utilisateurs sauf l'admin
    await userRepository.createQueryBuilder()
      .delete()
      .from(User)
      .where('id != :adminId', { adminId: adminUser.id })
      .execute();
    console.log('✅ Tous les utilisateurs non-admin supprimés');

    console.log('🎉 Nettoyage terminé ! Seule l\'admin "fallou senghor" reste dans la base.');

  } catch (error) {
    console.error('❌ Erreur lors du nettoyage:', error);
  } finally {
    await app.close();
  }
}

// Exécuter le nettoyage
cleanDatabase().catch(console.error);