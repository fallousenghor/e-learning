import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { hashPassword, comparePassword } from '../../utils/helpers';
import { generateVerificationToken } from '../../utils/helpers';
import { EmailService } from '../email/email.service';
import { LearningMode, UserRole, UserStatus } from '../../utils/enums';
import { UserResponseDto } from '../users/dto/user-response.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
  ) {}

  async register(dto: RegisterDto): Promise<{
    user: UserResponseDto;
    token: string;
    refreshToken: string;
  }> {
    // Check if user exists
    const existingUser = await this.userRepository.findOne({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already registered');
    }

    // Hash password
    const passwordHash = await hashPassword(dto.password);

    // Create user — default learning mode is ONLINE (platform is for online learners)
    const verificationToken = generateVerificationToken();
    const hashedVerificationToken = await hashPassword(verificationToken);

    const user = this.userRepository.create({
      email: dto.email,
      passwordHash,
      firstName: dto.firstName,
      lastName: dto.lastName,
      phone: dto.phone,
      // Public registration always creates a learner account.
      role: UserRole.APPRENANT,
      learningMode: LearningMode.ONLINE,
      status: UserStatus.INACTIVE, // Must verify email first
      resetToken: hashedVerificationToken,
    });

    await this.userRepository.save(user);

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Update refresh token in DB
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    // Send verification email
    const frontendUrl =
      this.configService.get<string>('app.frontendUrl') ||
      'http://localhost:4200';
    const verifyLink = `${frontendUrl}/auth/verify-email?token=${verificationToken}`;
    const html = `<p>Bonjour ${user.fullName},</p><p>Cliquez <a href="${verifyLink}">ici</a> pour vérifier votre email.</p>`;
    await this.emailService.send({
      to: user.email,
      subject: 'Vérifiez votre email — XAM XAM Elite',
      html,
    });

    // Send welcome email
    const welcomeHtml = this.emailService.generateWelcomeTemplate(
      user.fullName,
    );
    await this.emailService.send({
      to: user.email,
      subject: 'Bienvenue sur XAM XAM Elite ! 🎉',
      html: welcomeHtml,
    });

    // Return user without password
    return {
      user: this.mapUserToFrontendUser(user),
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async login(dto: LoginDto): Promise<{
    user: UserResponseDto;
    token: string;
    refreshToken: string;
  }> {
    const user = await this.validateUser(dto.email, dto.password);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    // Update last login
    await this.userRepository.update(user.id, { lastLogin: new Date() });

    return {
      user: this.mapUserToFrontendUser(user),
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async validateUser(email: string, password: string): Promise<User | null> {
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

    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return null;
    }

    return user;
  }

  async refreshTokens(
    userId: string,
    refreshToken: string,
  ): Promise<{ token: string; refreshToken: string }> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      select: ['id', 'email', 'role', 'refreshToken'],
    });

    if (!user || !user.refreshToken) {
      throw new UnauthorizedException('Access denied');
    }

    const refreshTokenMatches = await comparePassword(
      refreshToken,
      user.refreshToken,
    );
    if (!refreshTokenMatches) {
      throw new UnauthorizedException('Access denied');
    }

    const tokens = await this.generateTokens(user);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    return {
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async logout(userId: string): Promise<void> {
    await this.userRepository.update(userId, { refreshToken: '' });
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      // Don't reveal if user exists
      return { message: 'If the email exists, a reset link has been sent' };
    }

    // Generate reset token (UUID-like random string)
    const resetToken = generateVerificationToken();
    const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour expiry

    // Save hashed reset token to database
    const hashedResetToken = await hashPassword(resetToken);
    await this.userRepository.update(user.id, {
      resetToken: hashedResetToken,
      resetTokenExpires,
    });

    // Send email with reset link
    const frontendUrl =
      this.configService.get<string>('app.frontendUrl') ||
      'http://localhost:4200';
    const resetLink = `${frontendUrl}/auth/reset-password?token=${resetToken}`;
    const html = this.emailService.generatePasswordResetTemplate(
      resetLink,
      user.fullName,
    );

    await this.emailService.send({
      to: email,
      subject: 'Réinitialisation de votre mot de passe - XAM XAM Elite',
      html,
    });

    return { message: 'If the email exists, a reset link has been sent' };
  }

  async resetPassword(
    token: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    // Find all users with reset token
    const users = await this.userRepository
      .createQueryBuilder('user')
      .where('user.resetToken IS NOT NULL')
      .andWhere('user.resetTokenExpires > :now', { now: new Date() })
      .getMany();

    // Find the user whose reset token matches
    let matchedUser: User | null = null;
    for (const user of users) {
      if (user.resetToken) {
        const tokenMatches = await comparePassword(token, user.resetToken);
        if (tokenMatches) {
          matchedUser = user;
          break;
        }
      }
    }

    if (!matchedUser) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    // Hash new password and update user
    const hashedPassword = await hashPassword(newPassword);
    await this.userRepository.update(matchedUser.id, {
      passwordHash: hashedPassword,
      resetToken: undefined,
      resetTokenExpires: undefined,
    });

    return { message: 'Password reset successfully' };
  }

  private async generateTokens(
    user: User,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('jwt.secret') || 'default-secret',
        expiresIn: '1d' as const,
      }),
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('jwt.refreshSecret') ||
          'default-refresh-secret',
        expiresIn: '7d' as const,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(
    userId: string,
    refreshToken: string,
  ): Promise<void> {
    const hashedRefreshToken = await hashPassword(refreshToken);
    await this.userRepository.update(userId, {
      refreshToken: hashedRefreshToken,
    });
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    // Find users with matching verification token
    const users = await this.userRepository
      .createQueryBuilder('user')
      .where('user.resetToken IS NOT NULL')
      .getMany();

    let matchedUser: User | null = null;
    for (const user of users) {
      if (user.resetToken) {
        const tokenMatches = await comparePassword(token, user.resetToken);
        if (tokenMatches) {
          matchedUser = user;
          break;
        }
      }
    }

    if (!matchedUser) {
      throw new BadRequestException('Invalid verification token');
    }

    await this.userRepository.update(matchedUser.id, {
      emailVerifiedAt: new Date(),
      status: UserStatus.ACTIVE,
      resetToken: undefined,
    });

    return {
      message: 'Email verified successfully. Your account is now active.',
    };
  }

  private mapUserToFrontendUser(user: Partial<User>): UserResponseDto {
    const firstName = user.firstName ?? '';
    const lastName = user.lastName ?? '';
    const fullName = `${firstName} ${lastName}`.trim() || user.email || 'Utilisateur';
    const avatar =
      user.avatarUrl ||
      `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() ||
      fullName.slice(0, 2).toUpperCase();

    return {
      id: user.id as string,
      role:
        user.role === 'ADMIN'
          ? 'admin'
          : user.role === 'FORMATEUR' ||
              user.role === 'RESPONSABLE_DOMAINE'
            ? 'professor'
            : 'student',
      name: fullName,
      email: user.email as string,
      avatar,
      status:
        user.status === UserStatus.ACTIVE || user.status === UserStatus.GRADUATED
          ? 'active'
          : 'inactive',
      joined:
        user.created_at instanceof Date
          ? user.created_at.toISOString().split('T')[0]
          : undefined,
    };
  }
}
