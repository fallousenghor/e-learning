import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { EmailService } from '../email/email.service';
import { UserResponseDto } from '../users/dto/user-response.dto';
export declare class AuthService {
    private userRepository;
    private jwtService;
    private configService;
    private emailService;
    constructor(userRepository: Repository<User>, jwtService: JwtService, configService: ConfigService, emailService: EmailService);
    register(dto: RegisterDto): Promise<{
        user: UserResponseDto;
        token: string;
        refreshToken: string;
    }>;
    login(dto: LoginDto): Promise<{
        user: UserResponseDto;
        token: string;
        refreshToken: string;
    }>;
    validateUser(email: string, password: string): Promise<User | null>;
    refreshTokens(userId: string, refreshToken: string): Promise<{
        token: string;
        refreshToken: string;
    }>;
    logout(userId: string): Promise<void>;
    forgotPassword(email: string): Promise<{
        message: string;
    }>;
    resetPassword(token: string, newPassword: string): Promise<{
        message: string;
    }>;
    private generateTokens;
    private updateRefreshToken;
    verifyEmail(token: string): Promise<{
        message: string;
    }>;
    private mapUserToFrontendUser;
}
