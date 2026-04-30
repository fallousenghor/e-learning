import { Repository } from 'typeorm';
import { AuditLog } from '../../database/entities/audit-log.entity';
export interface CreateAuditLogDto {
    userId?: string;
    action: string;
    entityType?: string;
    entityId?: string;
    oldValues?: Record<string, any>;
    newValues?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
    details?: string;
}
export declare class AuditLogService {
    private auditLogRepository;
    constructor(auditLogRepository: Repository<AuditLog>);
    create(dto: CreateAuditLogDto): Promise<AuditLog>;
    findAll(page?: number, limit?: number, userId?: string, entityType?: string, action?: string): Promise<{
        logs: AuditLog[];
        total: number;
    }>;
    findByEntity(entityType: string, entityId: string): Promise<AuditLog[]>;
    findByUser(userId: string): Promise<AuditLog[]>;
}
