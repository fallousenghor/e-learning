import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Domain } from '../../database/entities/domain.entity';
import { Course } from '../../database/entities/course.entity';
import { FormationResponseDto } from '../domains/dto/formation-response.dto';
import { ModuleItemDto } from '../domains/dto/formation-response.dto';
import { DomainStatus, LearningMode, LessonStatus } from '../../utils/enums';
import { CreateDomainDto, UpdateDomainDto } from '../domains/dto/domain.dto';

@Injectable()
export class FormationsService {
  constructor(
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
  ) {}

  async findAll(): Promise<FormationResponseDto[]> {
    const domains = await this.domainRepository.find({
      where: { status: DomainStatus.ACTIVE },
      relations: [
        'formateurLead',
        'formateurs',
        'courses',
        'courses.lessons',
        'enrollments',
      ],
      order: { created_at: 'DESC' },
    });

    return domains.map((domain) => this.mapToFormationResponseDto(domain));
  }

  async findBySlug(slug: string): Promise<FormationResponseDto> {
    const domain = await this.domainRepository.findOne({
      where: { slug },
      relations: [
        'formateurLead',
        'formateurs',
        'courses',
        'courses.lessons',
        'enrollments',
      ],
    });

    if (!domain) {
      throw new Error('Domain not found');
    }

    return this.mapToFormationResponseDto(domain);
  }

  async create(dto: CreateDomainDto): Promise<FormationResponseDto> {
    const { formateurLeadId, formateurIds, ...domainData } = dto;
    const domain = this.domainRepository.create({
      ...domainData,
      status: dto.status ?? DomainStatus.ACTIVE,
      availableLearningModes: dto.availableLearningModes ?? [LearningMode.ONLINE],
      currentStudents: 0,
      ...(formateurLeadId
        ? { formateurLead: { id: formateurLeadId } }
        : {}),
      ...(formateurIds?.length
        ? { formateurs: formateurIds.map((id) => ({ id })) }
        : {}),
    });

    const saved = await this.domainRepository.save(domain);
    const hydrated = await this.domainRepository.findOne({
      where: { id: saved.id },
      relations: [
        'formateurLead',
        'formateurs',
        'courses',
        'courses.lessons',
        'enrollments',
      ],
    });

    return this.mapToFormationResponseDto((hydrated ?? saved) as Domain);
  }

  async update(id: string, dto: UpdateDomainDto): Promise<FormationResponseDto> {
    const domain = await this.domainRepository.findOne({
      where: { id },
      relations: [
        'formateurLead',
        'formateurs',
        'courses',
        'courses.lessons',
        'enrollments',
      ],
    });

    if (!domain) {
      throw new NotFoundException('Formation not found');
    }

    // Update the domain with the provided fields
    Object.assign(domain, dto);
    if (dto.formateurLeadId !== undefined) {
      domain.formateurLead = dto.formateurLeadId
        ? ({ id: dto.formateurLeadId } as Domain['formateurLead'])
        : (null as any);
    }
    if (dto.formateurIds !== undefined) {
      domain.formateurs = dto.formateurIds.map((id) => ({ id })) as Domain['formateurs'];
    }

    const saved = await this.domainRepository.save(domain);
    return this.mapToFormationResponseDto(saved);
  }

  async remove(id: string): Promise<void> {
    const domain = await this.domainRepository.findOne({ where: { id } });

    if (!domain) {
      throw new NotFoundException('Formation not found');
    }

    await this.domainRepository.remove(domain);
  }

  private mapToFormationResponseDto(domain: Domain): FormationResponseDto {
    // Compute total duration: sum of course.durationHours if available
    const totalDurationHours = (domain.courses || [])
      .filter(c => c.status === 'PUBLISHED' || c.status === 'SCHEDULED')
      .reduce((sum, c) => sum + (c.durationHours || 0), 0);

    const durationStr = totalDurationHours > 0
      ? `${Math.round(totalDurationHours)}h`
      : `${domain.durationMonths} mois`;

    // Determine professor name: formateurLead fullName or first formateur
    const professor = domain.formateurLead
      ? domain.formateurLead.fullName
      : domain.formateurs?.[0]?.fullName || 'Non assigné';

    // Determine category: use first word of domain.name (simple heuristic)
    const category = domain.name.split(' ')[0];

    // Map courses to modules
    const modules = (domain.courses || [])
      .filter(course => course.status === 'PUBLISHED' || course.status === 'SCHEDULED')
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((course): ModuleItemDto => ({
        id: course.id,
        title: course.title,
        lessons:
          course.lessons?.filter((lesson) => lesson.status === LessonStatus.PUBLISHED)
            .length || 0,
        completed: false,
        duration: course.durationHours ? `${course.durationHours}h` : '',
        locked: false,
      }));

    // Determine color: could be based on domain.id hash, or leave undefined
    // Use a default set of colors based on index? We'll leave undefined.
    return {
      id: domain.id,
      title: domain.name,
      category,
      professor,
      professorId: domain.formateurLead?.id || domain.formateurs?.[0]?.id,
      students: domain.currentStudents ?? 0,
      duration: durationStr,
      progress: 0, // User-specific; should be provided via user context if needed
      status: domain.status === 'ACTIVE' ? 'active' : 'draft',
      description: domain.description || '',
      trainerIds: domain.formateurs?.map((formateur) => formateur.id) || [],
      modules,
    };
  }
}
