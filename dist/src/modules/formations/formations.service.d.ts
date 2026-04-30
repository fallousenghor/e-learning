import { Repository } from 'typeorm';
import { Domain } from '../../database/entities/domain.entity';
import { Course } from '../../database/entities/course.entity';
import { FormationResponseDto } from '../domains/dto/formation-response.dto';
import { CreateDomainDto, UpdateDomainDto } from '../domains/dto/domain.dto';
export declare class FormationsService {
    private domainRepository;
    private courseRepository;
    constructor(domainRepository: Repository<Domain>, courseRepository: Repository<Course>);
    findAll(): Promise<FormationResponseDto[]>;
    findBySlug(slug: string): Promise<FormationResponseDto>;
    create(dto: CreateDomainDto): Promise<FormationResponseDto>;
    update(id: string, dto: UpdateDomainDto): Promise<FormationResponseDto>;
    remove(id: string): Promise<void>;
    private mapToFormationResponseDto;
}
