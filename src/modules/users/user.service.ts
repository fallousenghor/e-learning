import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Domain } from '../../database/entities/domain.entity';
import { Enrollment } from '../../database/entities/enrollment.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserProfileDto } from './dto/user-profile.dto';
import { StudentResponseDto } from './dto/student-response.dto';
import { ProfessorResponseDto } from './dto/professor-response.dto';
import { hashPassword } from '../../utils/helpers';
import {
  UserRole,
  UserStatus,
  LearningMode,
  EnrollmentStatus,
  EnrollmentType,
  PaymentStatus,
  ProfessionalSector,
} from '../../utils/enums';
import { UserResponseDto } from './dto/user-response.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Domain)
    private domainRepository: Repository<Domain>,
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
  ) {}

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async getProfileById(
    targetUserId: string,
    requestingUserId: string,
    requestingUserRole: UserRole,
  ): Promise<Partial<User>> {
    if (
      requestingUserRole !== UserRole.ADMIN &&
      requestingUserId !== targetUserId
    ) {
      throw new ForbiddenException(
        'You can only access your own profile unless you are an admin',
      );
    }

    const user = await this.findById(targetUserId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { passwordHash, refreshToken, resetToken, resetTokenExpires, ...result } =
      user;
    return result;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  async findAll(
    page = 1,
    limit = 20,
    search?: string,
  ): Promise<{ data: UserResponseDto[]; total: number }> {
    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (search) {
      queryBuilder.andWhere(
        '(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy('user.created_at', 'DESC')
      .getManyAndCount();

    return { data: data.map((user) => this.mapToFrontendUser(user)), total };
  }

  async create(userData: Partial<User>): Promise<Partial<User>> {
    // Check email uniqueness
    if (!userData.email) {
      throw new BadRequestException('Email is required');
    }
    const existing = await this.findByEmail(userData.email);
    if (existing) {
      throw new BadRequestException('Email already registered');
    }

    // Hash password if provided
    const createData = { ...userData } as Partial<User> & {
      password?: string;
      formationIds?: string[];
    };

    createData.professionalSector = this.normalizeProfessionalSector(
      createData.professionalSector,
    );

    if (createData.password) {
      createData.passwordHash = await hashPassword(createData.password);
      delete createData.password;
    } else if (createData.passwordHash) {
      createData.passwordHash = await hashPassword(
        createData.passwordHash as unknown as string,
      );
    }

    const user = this.userRepository.create({
      ...createData,
      learningMode: createData.learningMode || LearningMode.ONLINE,
      status: createData.status || UserStatus.INACTIVE,
    });

    if (createData.role === UserRole.FORMATEUR && createData.formationIds?.length) {
      user.domains = createData.formationIds.map((id) => ({ id } as Domain));
    }

    await this.userRepository.save(user);

    if (createData.role === UserRole.APPRENANT && createData.formationIds?.length) {
      for (const formationId of createData.formationIds) {
        const existing = await this.enrollmentRepository.findOne({
          where: { user: { id: user.id }, domain: { id: formationId } },
        });

        if (existing) {
          continue;
        }

        const enrollment = this.enrollmentRepository.create({
          user: { id: user.id } as User,
          domain: { id: formationId } as Domain,
          enrollmentType: EnrollmentType.ONLINE_ONLY,
          learningMode: LearningMode.ONLINE,
          status: EnrollmentStatus.ACTIVE,
          paymentStatus: PaymentStatus.COMPLETED,
          progress: 0,
        });
        await this.enrollmentRepository.save(enrollment);

        // Increment domain student count since enrollment is ACTIVE
        await this.domainRepository.increment(
          { id: formationId },
          'currentStudents',
          1,
        );
      }
    }

    const { passwordHash: _, ...result } = user;
    return result;
  }

  async bulkImport(
    usersData: Partial<User>[],
  ): Promise<{ created: number; errors: string[] }> {
    const errors: string[] = [];
    let created = 0;

    for (const userData of usersData) {
      try {
        if (!userData.email) {
          errors.push(
            `Missing email for user data: ${JSON.stringify(userData)}`,
          );
          continue;
        }

        const existing = await this.findByEmail(userData.email);
        if (existing) {
          errors.push(`Email already exists: ${userData.email}`);
          continue;
        }

        const userDataCopy = { ...userData } as any;
        if (userDataCopy.password) {
          userDataCopy.passwordHash = await hashPassword(userDataCopy.password);
          delete userDataCopy.password;
        }

        const user = this.userRepository.create({
          ...userDataCopy,
          learningMode: userDataCopy.learningMode || LearningMode.ONLINE,
          role: userDataCopy.role || UserRole.APPRENANT,
          status: userDataCopy.status || UserStatus.ACTIVE,
        });
        await this.userRepository.save(user);
        created++;
      } catch (err) {
        errors.push(
          `Failed to import user ${(usersData[created] as any)?.email || 'unknown'}: ${err.message}`,
        );
      }
    }

    return { created, errors };
  }

  async update(
    id: string,
    dto: UpdateUserDto,
    requestingUserId?: string,
    requestingUserRole?: UserRole,
  ): Promise<Partial<User>> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Ownership check: users can only update their own profile (admins can update anyone)
    if (
      requestingUserId &&
      requestingUserId !== id &&
      requestingUserRole !== UserRole.ADMIN
    ) {
      throw new BadRequestException('You can only update your own profile');
    }

    // Handle password change
    const dtoAny = dto as any;
    if (dtoAny.newPassword) {
      user.passwordHash = await hashPassword(dtoAny.newPassword);
      delete dtoAny.newPassword;
    }

    Object.assign(user, dto);
    const normalizedSector = this.normalizeProfessionalSector(
      user.professionalSector,
    );
    (user as any).professionalSector = normalizedSector;
    await this.userRepository.save(user);

    const { passwordHash: _, ...result } = user;
    return result;
  }

  async updateStatus(
    id: string,
    status: UserStatus,
  ): Promise<Partial<User>> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    user.status = status;
    await this.userRepository.save(user);

    const { passwordHash: _, ...result } = user;
    return result;
  }

  async remove(id: string): Promise<void> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    await this.userRepository.softDelete(id);
  }

  async count(): Promise<number> {
    return this.userRepository.count();
  }

  async getFullProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: [
        'enrollments',
        'enrollments.domain',
        'certificates',
        'certificates.domain',
        'domains',
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const { passwordHash, ...baseUser } = user;

    const enrollments = user.enrollments?.map((enrollment) => ({
      id: enrollment.id,
      enrollmentType: enrollment.enrollmentType,
      learningMode: enrollment.learningMode,
      enrollmentDate: enrollment.enrollmentDate.toISOString(),
      startDate: enrollment.startDate?.toISOString(),
      endDate: enrollment.endDate?.toISOString(),
      expectedEndDate: enrollment.expectedEndDate?.toISOString(),
      status: enrollment.status,
      progress: enrollment.progress,
      paymentStatus: enrollment.paymentStatus,
      domain: {
        id: enrollment.domain.id,
        name: enrollment.domain.name,
        slug: enrollment.domain.slug,
      },
    })) || [];

    const certificates = user.certificates?.map((certificate) => ({
      id: certificate.id,
      certificateNumber: certificate.certificateNumber,
      type: certificate.type,
      certificateUrl: certificate.certificateUrl,
      issuedAt: certificate.issuedAt.toISOString(),
      status: certificate.status,
      finalScore: certificate.finalScore,
      domain: {
        id: certificate.domain.id,
        name: certificate.domain.name,
      },
    })) || [];

    const domains = user.domains?.map((domain) => ({
      id: domain.id,
      name: domain.name,
      slug: domain.slug,
      currentStudents: domain.currentStudents,
    })) || [];

    const totalProgress =
      enrollments.length > 0
        ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
        : 0;

    const activeEnrollments = enrollments.filter((e) => e.status === 'ACTIVE').length;

    return {
      ...baseUser,
      fullName: user.fullName,
      enrollments,
      certificates,
      domains,
      totalProgress,
      activeEnrollments,
      certificatesCount: certificates.length,
      createdAt: user.created_at.toISOString(),
      updatedAt: user.updated_at.toISOString(),
    } as UserProfileDto;
  }

  async getAllStudents(): Promise<StudentResponseDto[]> {
    const users = await this.userRepository.find({
      where: { role: UserRole.APPRENANT },
      relations: ['enrollments', 'enrollments.domain', 'certificates', 'certificates.domain'],
      order: { created_at: 'DESC' },
    });

    return users.map((user) => {
      const { passwordHash, ...baseUser } = user;

      const enrollments = user.enrollments?.map((enrollment) => ({
        id: enrollment.id,
        enrollmentType: enrollment.enrollmentType,
        learningMode: enrollment.learningMode,
        enrollmentDate: enrollment.enrollmentDate.toISOString(),
        startDate: enrollment.startDate?.toISOString(),
        endDate: enrollment.endDate?.toISOString(),
        expectedEndDate: enrollment.expectedEndDate?.toISOString(),
        status: enrollment.status,
        progress: enrollment.progress,
        paymentStatus: enrollment.paymentStatus,
        certificateIssued: enrollment.certificateIssued,
        internshipValidated: enrollment.internshipValidated,
        finalProjectDefended: enrollment.finalProjectDefended,
        domain: {
          id: enrollment.domain.id,
          name: enrollment.domain.name,
          slug: enrollment.domain.slug,
          imageUrl: enrollment.domain.imageUrl,
        },
      })) || [];

      const certificates = user.certificates?.map((certificate) => ({
        id: certificate.id,
        certificateNumber: certificate.certificateNumber,
        type: certificate.type,
        issuedAt: certificate.issuedAt.toISOString(),
        status: certificate.status,
        finalScore: certificate.finalScore,
        domain: {
          id: certificate.domain.id,
          name: certificate.domain.name,
        },
      })) || [];

      const progressMap: Record<string, number> = {};
      enrollments.forEach((e) => {
        progressMap[e.domain.id] = e.progress;
      });

      // Compute avatar: use avatarUrl if exists, else initials
      const initials = `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
      const avatar = user.avatarUrl || initials;

      return {
        ...baseUser,
        name: user.fullName,
        avatar,
        formations: enrollments.map((e) => e.domain.id), // array of domain IDs
        progress: progressMap,
        totalProgress:
          enrollments.length > 0
            ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
            : 0,
        activeEnrollments: enrollments.filter((e) => e.status === 'ACTIVE').length,
        certificatesCount: certificates.length,
        status:
          user.status === UserStatus.ACTIVE || user.status === UserStatus.GRADUATED
            ? 'active'
            : 'inactive',
        joined: user.created_at.toISOString().split('T')[0],
        // Also include optional extra fields
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        city: user.city,
        country: user.country,
      } as StudentResponseDto;
    });
  }

  async getAllProfessors(): Promise<ProfessorResponseDto[]> {
    const users = await this.userRepository.find({
      where: { role: In([UserRole.FORMATEUR, UserRole.RESPONSABLE_DOMAINE]) },
      relations: ['domains', 'courses', 'courses.domain'],
      order: { created_at: 'DESC' },
    });

    return users.map((user) => {
      const { passwordHash, ...baseUser } = user;

      const domains = user.domains?.map((domain) => ({
        id: domain.id,
        name: domain.name,
        slug: domain.slug,
        imageUrl: domain.imageUrl,
        currentStudents: domain.currentStudents,
      })) || [];

      const courses = user.courses?.map((course) => ({
        id: course.id,
        title: course.title,
        orderIndex: course.orderIndex,
        status: course.status,
        domain: {
          id: course.domain.id,
          name: course.domain.name,
        },
      })) || [];

      const totalStudents = domains.reduce((sum, domain) => sum + domain.currentStudents, 0);

      const initials = `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
      const avatar = user.avatarUrl || initials;

      return {
        ...baseUser,
        name: user.fullName,
        avatar,
        speciality: user.professionalSector || 'Non spécifié',
        formations: domains.map((domain) => domain.id),
        students: totalStudents,
        status:
          user.status === UserStatus.ACTIVE || user.status === UserStatus.GRADUATED
            ? 'active'
            : 'inactive',
        joined: user.created_at.toISOString().split('T')[0],
        // Extra fields
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone,
        bio: user.bio,
        academicLevel: user.academicLevel,
        professionalSector: user.professionalSector,
        domains,
        courses,
      } as ProfessorResponseDto;
    });
  }

  /**
   * Get a single professor by ID
   */
  async getProfessorById(id: string): Promise<ProfessorResponseDto | null> {
    const user = await this.userRepository.findOne({
      where: {
        id,
        role: In([UserRole.FORMATEUR, UserRole.RESPONSABLE_DOMAINE]),
      },
      relations: ['domains', 'courses', 'courses.domain'],
    });

    if (!user) return null;

    const { passwordHash, ...baseUser } = user;

    const domains = user.domains?.map((domain) => ({
      id: domain.id,
      name: domain.name,
      slug: domain.slug,
      currentStudents: domain.currentStudents,
    })) || [];

    const courses = user.courses?.map((course) => ({
      id: course.id,
      title: course.title,
      domain: {
        id: course.domain.id,
        name: course.domain.name,
      },
    })) || [];

    const initials = `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
    const avatar = user.avatarUrl || initials;

    return {
      ...baseUser,
      name: user.fullName,
      avatar,
      speciality: user.professionalSector || 'Non spécifié',
      students: domains.reduce((sum, d) => sum + (d.currentStudents || 0), 0),
      status: user.status === UserStatus.ACTIVE ? 'active' : 'inactive',
      joined: user.created_at.toISOString().split('T')[0],
      formations: domains.map((d) => d.id),
      domains,
      courses,
    } as ProfessorResponseDto;
  }

  /**
   * Get a single student by ID
   */
  async getStudentById(id: string): Promise<StudentResponseDto | null> {
    const user = await this.userRepository.findOne({
      where: { id, role: UserRole.APPRENANT },
      relations: ['enrollments', 'enrollments.domain', 'certificates'],
    });

    if (!user) return null;

    const { passwordHash, ...baseUser } = user;

    const enrollments = user.enrollments || [];
    const progressMap: Record<string, number> = {};
    enrollments.forEach((e) => {
      progressMap[e.domain.id] = e.progress || 0;
    });

    const initials = `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
    const avatar = user.avatarUrl || initials;

    return {
      ...baseUser,
      name: user.fullName,
      avatar,
      formations: enrollments.map((e) => e.domain.id),
      progress: progressMap,
      status:
        user.status === UserStatus.ACTIVE || user.status === UserStatus.GRADUATED
          ? 'active'
          : 'inactive',
      joined: user.created_at.toISOString().split('T')[0],
    } as StudentResponseDto;
  }

  private mapToFrontendUser(user: User): UserResponseDto {
    const firstName = user.firstName ?? '';
    const lastName = user.lastName ?? '';
    const name = `${firstName} ${lastName}`.trim() || user.email;
    const avatar =
      user.avatarUrl ||
      `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() ||
      name.slice(0, 2).toUpperCase();

    return {
      id: user.id,
      role:
        user.role === UserRole.ADMIN
          ? 'admin'
          : user.role === UserRole.FORMATEUR ||
              user.role === UserRole.RESPONSABLE_DOMAINE
            ? 'professor'
            : 'student',
      name,
      email: user.email,
      avatar,
      subject:
        user.role === UserRole.FORMATEUR
          ? user.professionalSector || undefined
          : undefined,
      status:
        user.status === UserStatus.ACTIVE || user.status === UserStatus.GRADUATED
          ? 'active'
          : 'inactive',
      joined: user.created_at?.toISOString().split('T')[0],
    };
  }

  private normalizeProfessionalSector(
    value?: ProfessionalSector | string | null,
  ): ProfessionalSector | undefined {
    if (!value) {
      return undefined;
    }

    const normalized = String(value).trim().toUpperCase();

    if (
      Object.values(ProfessionalSector).includes(
        normalized as ProfessionalSector,
      )
    ) {
      return normalized as ProfessionalSector;
    }

    const aliases: Record<string, ProfessionalSector> = {
      AI: ProfessionalSector.INFORMATIQUE,
      IA: ProfessionalSector.INFORMATIQUE,
      IT: ProfessionalSector.INFORMATIQUE,
      TECH: ProfessionalSector.INFORMATIQUE,
      TECHNOLOGIE: ProfessionalSector.INFORMATIQUE,
      DEVELOPPEMENT: ProfessionalSector.INFORMATIQUE,
      DEV: ProfessionalSector.INFORMATIQUE,
      DATA: ProfessionalSector.INFORMATIQUE,
      DIGITAL: ProfessionalSector.MARKETING,
      BUSINESS: ProfessionalSector.COMMERCE,
      RH: ProfessionalSector.RESSOURCES_HUMAINES,
      HR: ProfessionalSector.RESSOURCES_HUMAINES,
      HEALTH: ProfessionalSector.SANTE,
      EDUCATION: ProfessionalSector.EDUCATION,
      AUTRE: ProfessionalSector.AUTRE,
      OTHER: ProfessionalSector.AUTRE,
    };

    return aliases[normalized] ?? ProfessionalSector.AUTRE;
  }
}
