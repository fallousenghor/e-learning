"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const typeorm_1 = require("typeorm");
const app_module_1 = require("./src/app.module");
async function syncCounts() {
    console.log('🔄 Synchronisation des compteurs...');
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const dataSource = app.get(typeorm_1.DataSource);
    try {
        const { EnrollmentService } = await Promise.resolve().then(() => require('./src/modules/enrollments/enrollment.service'));
        const enrollmentService = app.get(EnrollmentService);
        const result = await enrollmentService.syncDomainCurrentStudents();
        console.log(`✅ ${result.updated} domaine(s) mis à jour`);
    }
    catch (error) {
        console.error('❌ Erreur during sync:', error);
    }
    finally {
        await app.close();
        process.exit(0);
    }
}
syncCounts().catch(console.error);
//# sourceMappingURL=sync-counts.js.map