import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Domain } from '../../database/entities/domain.entity';
import { CreateDomainDto, UpdateDomainDto } from './dto/domain.dto';

@Injectable()
export class DomainService {
  constructor(
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
  ) {}

  async create(dto: CreateDomainDto): Promise<Domain> {
    const domain = this.domainRepository.create(dto);
    return this.domainRepository.save(domain);
  }

  async findAll(
    status?: string,
    page = 1,
    limit = 20,
  ): Promise<{ data: Domain[]; total: number }> {
    const queryBuilder = this.domainRepository
      .createQueryBuilder('domain')
      .leftJoinAndSelect('domain.formateurLead', 'formateurLead');

    if (status) {
      queryBuilder.andWhere('domain.status = :status', { status });
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('domain.created_at', 'DESC')
      .getManyAndCount();

    return { data, total };
  }

  async findOne(id: string): Promise<Domain> {
    const domain = await this.domainRepository.findOne({
      where: { id },
      relations: ['formateurLead', 'formateurs', 'courses'],
    });

    if (!domain) {
      throw new NotFoundException('Domain not found');
    }

    return domain;
  }

  async findBySlug(slug: string): Promise<Domain> {
    const domain = await this.domainRepository.findOne({ where: { slug } });
    if (!domain) {
      throw new NotFoundException('Domain not found');
    }
    return domain;
  }

  async update(id: string, dto: UpdateDomainDto): Promise<Domain> {
    const domain = await this.findOne(id);
    Object.assign(domain, dto);
    return this.domainRepository.save(domain);
  }

  async remove(id: string): Promise<void> {
    await this.findOne(id);
    await this.domainRepository.softDelete(id);
  }

  async count(): Promise<number> {
    return this.domainRepository.count();
  }
}
