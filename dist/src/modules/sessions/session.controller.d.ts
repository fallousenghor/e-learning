import { SessionService, CreateSessionFrontendDto, CreateSessionDto, UpdateSessionDto } from './session.service';
import { UserRole, SessionType } from '../../utils/enums';
export declare class SessionController {
    private readonly sessionService;
    constructor(sessionService: SessionService);
    findAll(page?: number, limit?: number, type?: SessionType): Promise<{
        sessions: import("./dto").SessionItemDto[];
        total: number;
    }>;
    upcoming(limit?: number): Promise<import("./dto").SessionItemDto[]>;
    findByDomain(domainId: string): Promise<import("./dto").SessionItemDto[]>;
    findOne(id: string): Promise<import("../../database/entities/session.entity").Session>;
    create(dto: CreateSessionDto | CreateSessionFrontendDto): Promise<import("../../database/entities/session.entity").Session | import("./dto").SessionItemDto>;
    update(id: string, dto: UpdateSessionDto): Promise<import("../../database/entities/session.entity").Session>;
    remove(id: string): Promise<void>;
    register(id: string, body: {
        userId: string;
    }, currentUserId: string, currentUserRole: UserRole): Promise<void>;
    unregister(id: string, body: {
        userId: string;
    }, currentUserId: string, currentUserRole: UserRole): Promise<void>;
}
