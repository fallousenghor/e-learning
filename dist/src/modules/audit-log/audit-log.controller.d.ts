import { AuditLogService } from './audit-log.service';
export declare class AuditLogController {
    private readonly auditLogService;
    constructor(auditLogService: AuditLogService);
    findAll(page?: number, limit?: number, userId?: string, entityType?: string, action?: string): Promise<{
        logs: import("../../database/entities/audit-log.entity").AuditLog[];
        total: number;
    }>;
    findByEntity(entityType: string, entityId: string): Promise<import("../../database/entities/audit-log.entity").AuditLog[]>;
    findByUser(userId: string): Promise<import("../../database/entities/audit-log.entity").AuditLog[]>;
}
