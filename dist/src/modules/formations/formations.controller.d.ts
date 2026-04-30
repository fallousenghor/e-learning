import { FormationsService } from './formations.service';
import { CreateDomainDto, UpdateDomainDto } from '../domains/dto/domain.dto';
export declare class FormationsController {
    private readonly formationsService;
    constructor(formationsService: FormationsService);
    findAll(): Promise<import("../domains/dto/formation-response.dto").FormationResponseDto[]>;
    findBySlug(slug: string): Promise<import("../domains/dto/formation-response.dto").FormationResponseDto>;
    create(dto: CreateDomainDto): Promise<import("../domains/dto/formation-response.dto").FormationResponseDto>;
    update(id: string, dto: UpdateDomainDto): Promise<import("../domains/dto/formation-response.dto").FormationResponseDto>;
    remove(id: string): Promise<{
        message: string;
    }>;
}
