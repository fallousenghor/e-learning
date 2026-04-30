"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../database/entities/user.entity");
const domain_entity_1 = require("../../database/entities/domain.entity");
const enrollment_entity_1 = require("../../database/entities/enrollment.entity");
const helpers_1 = require("../../utils/helpers");
const enums_1 = require("../../utils/enums");
let UserService = class UserService {
    userRepository;
    domainRepository;
    enrollmentRepository;
    constructor(userRepository, domainRepository, enrollmentRepository) {
        this.userRepository = userRepository;
        this.domainRepository = domainRepository;
        this.enrollmentRepository = enrollmentRepository;
    }
    async findById(id) {
        return this.userRepository.findOne({ where: { id } });
    }
    async getProfileById(targetUserId, requestingUserId, requestingUserRole) {
        if (requestingUserRole !== enums_1.UserRole.ADMIN &&
            requestingUserId !== targetUserId) {
            throw new common_1.ForbiddenException('You can only access your own profile unless you are an admin');
        }
        const user = await this.findById(targetUserId);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        const { passwordHash, refreshToken, resetToken, resetTokenExpires, ...result } = user;
        return result;
    }
    async findByEmail(email) {
        return this.userRepository.findOne({ where: { email } });
    }
    async findAll(page = 1, limit = 20, search) {
        const queryBuilder = this.userRepository.createQueryBuilder('user');
        if (search) {
            queryBuilder.andWhere('(user.firstName ILIKE :search OR user.lastName ILIKE :search OR user.email ILIKE :search)', { search: `%${search}%` });
        }
        const [data, total] = await queryBuilder
            .skip((page - 1) * limit)
            .take(limit)
            .orderBy('user.created_at', 'DESC')
            .getManyAndCount();
        return { data: data.map((user) => this.mapToFrontendUser(user)), total };
    }
    async create(userData) {
        if (!userData.email) {
            throw new common_1.BadRequestException('Email is required');
        }
        const existing = await this.findByEmail(userData.email);
        if (existing) {
            throw new common_1.BadRequestException('Email already registered');
        }
        const createData = { ...userData };
        createData.professionalSector = this.normalizeProfessionalSector(createData.professionalSector);
        if (createData.password) {
            createData.passwordHash = await (0, helpers_1.hashPassword)(createData.password);
            delete createData.password;
        }
        else if (createData.passwordHash) {
            createData.passwordHash = await (0, helpers_1.hashPassword)(createData.passwordHash);
        }
        const user = this.userRepository.create({
            ...createData,
            learningMode: createData.learningMode || enums_1.LearningMode.ONLINE,
            status: createData.status || enums_1.UserStatus.INACTIVE,
        });
        if (createData.role === enums_1.UserRole.FORMATEUR && createData.formationIds?.length) {
            user.domains = createData.formationIds.map((id) => ({ id }));
        }
        await this.userRepository.save(user);
        if (createData.role === enums_1.UserRole.APPRENANT && createData.formationIds?.length) {
            for (const formationId of createData.formationIds) {
                const existing = await this.enrollmentRepository.findOne({
                    where: { user: { id: user.id }, domain: { id: formationId } },
                });
                if (existing) {
                    continue;
                }
                const enrollment = this.enrollmentRepository.create({
                    user: { id: user.id },
                    domain: { id: formationId },
                    enrollmentType: enums_1.EnrollmentType.ONLINE_ONLY,
                    learningMode: enums_1.LearningMode.ONLINE,
                    status: enums_1.EnrollmentStatus.ACTIVE,
                    paymentStatus: enums_1.PaymentStatus.COMPLETED,
                    progress: 0,
                });
                await this.enrollmentRepository.save(enrollment);
                await this.domainRepository.increment({ id: formationId }, 'currentStudents', 1);
            }
        }
        const { passwordHash: _, ...result } = user;
        return result;
    }
    async bulkImport(usersData) {
        const errors = [];
        let created = 0;
        for (const userData of usersData) {
            try {
                if (!userData.email) {
                    errors.push(`Missing email for user data: ${JSON.stringify(userData)}`);
                    continue;
                }
                const existing = await this.findByEmail(userData.email);
                if (existing) {
                    errors.push(`Email already exists: ${userData.email}`);
                    continue;
                }
                const userDataCopy = { ...userData };
                if (userDataCopy.password) {
                    userDataCopy.passwordHash = await (0, helpers_1.hashPassword)(userDataCopy.password);
                    delete userDataCopy.password;
                }
                const user = this.userRepository.create({
                    ...userDataCopy,
                    learningMode: userDataCopy.learningMode || enums_1.LearningMode.ONLINE,
                    role: userDataCopy.role || enums_1.UserRole.APPRENANT,
                    status: userDataCopy.status || enums_1.UserStatus.ACTIVE,
                });
                await this.userRepository.save(user);
                created++;
            }
            catch (err) {
                errors.push(`Failed to import user ${usersData[created]?.email || 'unknown'}: ${err.message}`);
            }
        }
        return { created, errors };
    }
    async update(id, dto, requestingUserId, requestingUserRole) {
        const user = await this.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        if (requestingUserId &&
            requestingUserId !== id &&
            requestingUserRole !== enums_1.UserRole.ADMIN) {
            throw new common_1.BadRequestException('You can only update your own profile');
        }
        const dtoAny = dto;
        if (dtoAny.newPassword) {
            user.passwordHash = await (0, helpers_1.hashPassword)(dtoAny.newPassword);
            delete dtoAny.newPassword;
        }
        Object.assign(user, dto);
        const normalizedSector = this.normalizeProfessionalSector(user.professionalSector);
        user.professionalSector = normalizedSector;
        await this.userRepository.save(user);
        const { passwordHash: _, ...result } = user;
        return result;
    }
    async updateStatus(id, status) {
        const user = await this.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        user.status = status;
        await this.userRepository.save(user);
        const { passwordHash: _, ...result } = user;
        return result;
    }
    async remove(id) {
        const user = await this.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        await this.userRepository.softDelete(id);
    }
    async count() {
        return this.userRepository.count();
    }
    async getFullProfile(userId) {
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
            throw new common_1.NotFoundException('User not found');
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
        const totalProgress = enrollments.length > 0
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
        };
    }
    async getAllStudents() {
        const users = await this.userRepository.find({
            where: { role: enums_1.UserRole.APPRENANT },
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
            const progressMap = {};
            enrollments.forEach((e) => {
                progressMap[e.domain.id] = e.progress;
            });
            const initials = `${user.firstName?.charAt(0) || ''}${user.lastName?.charAt(0) || ''}`.toUpperCase();
            const avatar = user.avatarUrl || initials;
            return {
                ...baseUser,
                name: user.fullName,
                avatar,
                formations: enrollments.map((e) => e.domain.id),
                progress: progressMap,
                totalProgress: enrollments.length > 0
                    ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / enrollments.length)
                    : 0,
                activeEnrollments: enrollments.filter((e) => e.status === 'ACTIVE').length,
                certificatesCount: certificates.length,
                status: user.status === enums_1.UserStatus.ACTIVE || user.status === enums_1.UserStatus.GRADUATED
                    ? 'active'
                    : 'inactive',
                joined: user.created_at.toISOString().split('T')[0],
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                city: user.city,
                country: user.country,
            };
        });
    }
    async getAllProfessors() {
        const users = await this.userRepository.find({
            where: { role: (0, typeorm_2.In)([enums_1.UserRole.FORMATEUR, enums_1.UserRole.RESPONSABLE_DOMAINE]) },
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
                status: user.status === enums_1.UserStatus.ACTIVE || user.status === enums_1.UserStatus.GRADUATED
                    ? 'active'
                    : 'inactive',
                joined: user.created_at.toISOString().split('T')[0],
                firstName: user.firstName,
                lastName: user.lastName,
                phone: user.phone,
                bio: user.bio,
                academicLevel: user.academicLevel,
                professionalSector: user.professionalSector,
                domains,
                courses,
            };
        });
    }
    async getProfessorById(id) {
        const user = await this.userRepository.findOne({
            where: {
                id,
                role: (0, typeorm_2.In)([enums_1.UserRole.FORMATEUR, enums_1.UserRole.RESPONSABLE_DOMAINE]),
            },
            relations: ['domains', 'courses', 'courses.domain'],
        });
        if (!user)
            return null;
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
            status: user.status === enums_1.UserStatus.ACTIVE ? 'active' : 'inactive',
            joined: user.created_at.toISOString().split('T')[0],
            formations: domains.map((d) => d.id),
            domains,
            courses,
        };
    }
    async getStudentById(id) {
        const user = await this.userRepository.findOne({
            where: { id, role: enums_1.UserRole.APPRENANT },
            relations: ['enrollments', 'enrollments.domain', 'certificates'],
        });
        if (!user)
            return null;
        const { passwordHash, ...baseUser } = user;
        const enrollments = user.enrollments || [];
        const progressMap = {};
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
            status: user.status === enums_1.UserStatus.ACTIVE || user.status === enums_1.UserStatus.GRADUATED
                ? 'active'
                : 'inactive',
            joined: user.created_at.toISOString().split('T')[0],
        };
    }
    mapToFrontendUser(user) {
        const firstName = user.firstName ?? '';
        const lastName = user.lastName ?? '';
        const name = `${firstName} ${lastName}`.trim() || user.email;
        const avatar = user.avatarUrl ||
            `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() ||
            name.slice(0, 2).toUpperCase();
        return {
            id: user.id,
            role: user.role === enums_1.UserRole.ADMIN
                ? 'admin'
                : user.role === enums_1.UserRole.FORMATEUR ||
                    user.role === enums_1.UserRole.RESPONSABLE_DOMAINE
                    ? 'professor'
                    : 'student',
            name,
            email: user.email,
            avatar,
            subject: user.role === enums_1.UserRole.FORMATEUR
                ? user.professionalSector || undefined
                : undefined,
            status: user.status === enums_1.UserStatus.ACTIVE || user.status === enums_1.UserStatus.GRADUATED
                ? 'active'
                : 'inactive',
            joined: user.created_at?.toISOString().split('T')[0],
        };
    }
    normalizeProfessionalSector(value) {
        if (!value) {
            return undefined;
        }
        const normalized = String(value).trim().toUpperCase();
        if (Object.values(enums_1.ProfessionalSector).includes(normalized)) {
            return normalized;
        }
        const aliases = {
            AI: enums_1.ProfessionalSector.INFORMATIQUE,
            IA: enums_1.ProfessionalSector.INFORMATIQUE,
            IT: enums_1.ProfessionalSector.INFORMATIQUE,
            TECH: enums_1.ProfessionalSector.INFORMATIQUE,
            TECHNOLOGIE: enums_1.ProfessionalSector.INFORMATIQUE,
            DEVELOPPEMENT: enums_1.ProfessionalSector.INFORMATIQUE,
            DEV: enums_1.ProfessionalSector.INFORMATIQUE,
            DATA: enums_1.ProfessionalSector.INFORMATIQUE,
            DIGITAL: enums_1.ProfessionalSector.MARKETING,
            BUSINESS: enums_1.ProfessionalSector.COMMERCE,
            RH: enums_1.ProfessionalSector.RESSOURCES_HUMAINES,
            HR: enums_1.ProfessionalSector.RESSOURCES_HUMAINES,
            HEALTH: enums_1.ProfessionalSector.SANTE,
            EDUCATION: enums_1.ProfessionalSector.EDUCATION,
            AUTRE: enums_1.ProfessionalSector.AUTRE,
            OTHER: enums_1.ProfessionalSector.AUTRE,
        };
        return aliases[normalized] ?? enums_1.ProfessionalSector.AUTRE;
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(domain_entity_1.Domain)),
    __param(2, (0, typeorm_1.InjectRepository)(enrollment_entity_1.Enrollment)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], UserService);
//# sourceMappingURL=user.service.js.map