import { BaseEntityClass } from './base.entity';
import { User } from './user.entity';
export declare class AuditLog extends BaseEntityClass {
    userId: string;
    action: string;
    entityType: string;
    entityId: string;
    oldValues: Record<string, any>;
    newValues: Record<string, any>;
    ipAddress: string;
    userAgent: string;
    details: string;
    user: User;
}
