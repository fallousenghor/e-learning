import { Repository } from 'typeorm';
import { Domain } from '../../database/entities/domain.entity';
import { CreateDomainDto, UpdateDomainDto } from './dto/domain.dto';
export declare class DomainService {
    private domainRepository;
    constructor(domainRepository: Repository<Domain>);
    create(dto: CreateDomainDto): Promise<Domain>;
    findAll(status?: string, page?: number, limit?: number): Promise<{
        data: Domain[];
        total: number;
    }>;
    findOne(id: string): Promise<Domain>;
    findBySlug(slug: string): Promise<Domain>;
    update(id: string, dto: UpdateDomainDto): Promise<Domain>;
    remove(id: string): Promise<void>;
    count(): Promise<number>;
}
