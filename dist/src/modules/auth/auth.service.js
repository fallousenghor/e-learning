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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("../../database/entities/user.entity");
const helpers_1 = require("../../utils/helpers");
const helpers_2 = require("../../utils/helpers");
const email_service_1 = require("../email/email.service");
const enums_1 = require("../../utils/enums");
let AuthService = class AuthService {
    userRepository;
    jwtService;
    configService;
    emailService;
    constructor(userRepository, jwtService, configService, emailService) {
        this.userRepository = userRepository;
        this.jwtService = jwtService;
        this.configService = configService;
        this.emailService = emailService;
    }
    async register(dto) {
        const existingUser = await this.userRepository.findOne({
            where: { email: dto.email },
        });
        if (existingUser) {
            throw new common_1.ConflictException('Email already registered');
        }
        const passwordHash = await (0, helpers_1.hashPassword)(dto.password);
        const verificationToken = (0, helpers_2.generateVerificationToken)();
        const hashedVerificationToken = await (0, helpers_1.hashPassword)(verificationToken);
        const user = this.userRepository.create({
            email: dto.email,
            passwordHash,
            firstName: dto.firstName,
            lastName: dto.lastName,
            phone: dto.phone,
            role: enums_1.UserRole.APPRENANT,
            learningMode: enums_1.LearningMode.ONLINE,
            status: enums_1.UserStatus.INACTIVE,
            resetToken: hashedVerificationToken,
        });
        await this.userRepository.save(user);
        const tokens = await this.generateTokens(user);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
        const frontendUrl = this.configService.get('app.frontendUrl') ||
            'http://localhost:4200';
        const verifyLink = `${frontendUrl}/auth/verify-email?token=${verificationToken}`;
        const html = `<p>Bonjour ${user.fullName},</p><p>Cliquez <a href="${verifyLink}">ici</a> pour vérifier votre email.</p>`;
        await this.emailService.send({
            to: user.email,
            subject: 'Vérifiez votre email — XAM XAM Elite',
            html,
        });
        const welcomeHtml = this.emailService.generateWelcomeTemplate(user.fullName);
        await this.emailService.send({
            to: user.email,
            subject: 'Bienvenue sur XAM XAM Elite ! 🎉',
            html: welcomeHtml,
        });
        return {
            user: this.mapUserToFrontendUser(user),
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
        };
    }
    async login(dto) {
        const user = await this.validateUser(dto.email, dto.password);
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const tokens = await this.generateTokens(user);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
        await this.userRepository.update(user.id, { lastLogin: new Date() });
        return {
            user: this.mapUserToFrontendUser(user),
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
        };
    }
    async validateUser(email, password) {
        const user = await this.userRepository.findOne({
            where: { email },
            select: [
                'id',
                'email',
                'passwordHash',
                'role',
                'status',
                'firstName',
                'lastName',
            ],
        });
        if (!user) {
            return null;
        }
        const isPasswordValid = await (0, helpers_1.comparePassword)(password, user.passwordHash);
        if (!isPasswordValid) {
            return null;
        }
        return user;
    }
    async refreshTokens(userId, refreshToken) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            select: ['id', 'email', 'role', 'refreshToken'],
        });
        if (!user || !user.refreshToken) {
            throw new common_1.UnauthorizedException('Access denied');
        }
        const refreshTokenMatches = await (0, helpers_1.comparePassword)(refreshToken, user.refreshToken);
        if (!refreshTokenMatches) {
            throw new common_1.UnauthorizedException('Access denied');
        }
        const tokens = await this.generateTokens(user);
        await this.updateRefreshToken(user.id, tokens.refreshToken);
        return {
            token: tokens.accessToken,
            refreshToken: tokens.refreshToken,
        };
    }
    async logout(userId) {
        await this.userRepository.update(userId, { refreshToken: '' });
    }
    async forgotPassword(email) {
        const user = await this.userRepository.findOne({ where: { email } });
        if (!user) {
            return { message: 'If the email exists, a reset link has been sent' };
        }
        const resetToken = (0, helpers_2.generateVerificationToken)();
        const resetTokenExpires = new Date(Date.now() + 3600000);
        const hashedResetToken = await (0, helpers_1.hashPassword)(resetToken);
        await this.userRepository.update(user.id, {
            resetToken: hashedResetToken,
            resetTokenExpires,
        });
        const frontendUrl = this.configService.get('app.frontendUrl') ||
            'http://localhost:4200';
        const resetLink = `${frontendUrl}/auth/reset-password?token=${resetToken}`;
        const html = this.emailService.generatePasswordResetTemplate(resetLink, user.fullName);
        await this.emailService.send({
            to: email,
            subject: 'Réinitialisation de votre mot de passe - XAM XAM Elite',
            html,
        });
        return { message: 'If the email exists, a reset link has been sent' };
    }
    async resetPassword(token, newPassword) {
        const users = await this.userRepository
            .createQueryBuilder('user')
            .where('user.resetToken IS NOT NULL')
            .andWhere('user.resetTokenExpires > :now', { now: new Date() })
            .getMany();
        let matchedUser = null;
        for (const user of users) {
            if (user.resetToken) {
                const tokenMatches = await (0, helpers_1.comparePassword)(token, user.resetToken);
                if (tokenMatches) {
                    matchedUser = user;
                    break;
                }
            }
        }
        if (!matchedUser) {
            throw new common_1.BadRequestException('Invalid or expired reset token');
        }
        const hashedPassword = await (0, helpers_1.hashPassword)(newPassword);
        await this.userRepository.update(matchedUser.id, {
            passwordHash: hashedPassword,
            resetToken: undefined,
            resetTokenExpires: undefined,
        });
        return { message: 'Password reset successfully' };
    }
    async generateTokens(user) {
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('jwt.secret') || 'default-secret',
                expiresIn: '1d',
            }),
            this.jwtService.signAsync(payload, {
                secret: this.configService.get('jwt.refreshSecret') ||
                    'default-refresh-secret',
                expiresIn: '7d',
            }),
        ]);
        return { accessToken, refreshToken };
    }
    async updateRefreshToken(userId, refreshToken) {
        const hashedRefreshToken = await (0, helpers_1.hashPassword)(refreshToken);
        await this.userRepository.update(userId, {
            refreshToken: hashedRefreshToken,
        });
    }
    async verifyEmail(token) {
        const users = await this.userRepository
            .createQueryBuilder('user')
            .where('user.resetToken IS NOT NULL')
            .getMany();
        let matchedUser = null;
        for (const user of users) {
            if (user.resetToken) {
                const tokenMatches = await (0, helpers_1.comparePassword)(token, user.resetToken);
                if (tokenMatches) {
                    matchedUser = user;
                    break;
                }
            }
        }
        if (!matchedUser) {
            throw new common_1.BadRequestException('Invalid verification token');
        }
        await this.userRepository.update(matchedUser.id, {
            emailVerifiedAt: new Date(),
            status: enums_1.UserStatus.ACTIVE,
            resetToken: undefined,
        });
        return {
            message: 'Email verified successfully. Your account is now active.',
        };
    }
    mapUserToFrontendUser(user) {
        const firstName = user.firstName ?? '';
        const lastName = user.lastName ?? '';
        const fullName = `${firstName} ${lastName}`.trim() || user.email || 'Utilisateur';
        const avatar = user.avatarUrl ||
            `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() ||
            fullName.slice(0, 2).toUpperCase();
        return {
            id: user.id,
            role: user.role === 'ADMIN'
                ? 'admin'
                : user.role === 'FORMATEUR' ||
                    user.role === 'RESPONSABLE_DOMAINE'
                    ? 'professor'
                    : 'student',
            name: fullName,
            email: user.email,
            avatar,
            status: user.status === enums_1.UserStatus.ACTIVE || user.status === enums_1.UserStatus.GRADUATED
                ? 'active'
                : 'inactive',
            joined: user.created_at instanceof Date
                ? user.created_at.toISOString().split('T')[0]
                : undefined,
        };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        jwt_1.JwtService,
        config_1.ConfigService,
        email_service_1.EmailService])
], AuthService);
//# sourceMappingURL=auth.service.js.map