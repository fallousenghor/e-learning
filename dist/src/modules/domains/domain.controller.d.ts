import { DomainService } from './domain.service';
import { CreateDomainDto, UpdateDomainDto } from './dto/domain.dto';
export declare class DomainController {
    private readonly domainService;
    constructor(domainService: DomainService);
    findAll(status?: string, page?: number, limit?: number): Promise<{
        data: import("../../database/entities").Domain[];
        total: number;
    }>;
    findOne(id: string): Promise<import("../../database/entities").Domain>;
    create(dto: CreateDomainDto): Promise<import("../../database/entities").Domain>;
    update(id: string, dto: UpdateDomainDto): Promise<import("../../database/entities").Domain>;
    remove(id: string): Promise<void>;
}
