import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UserRole } from '../../utils/enums';
import { UserService } from '../users/user.service';
import { UserProfileDto } from '../users/dto/user-profile.dto';
interface CurrentUserDto {
    id: string;
    email: string;
    role: UserRole;
    refreshToken?: string;
}
export declare class AuthController {
    private readonly authService;
    private readonly userService;
    constructor(authService: AuthService, userService: UserService);
    register(dto: RegisterDto): Promise<{
        user: import("../users/dto").UserResponseDto;
        token: string;
        refreshToken: string;
    }>;
    login(dto: LoginDto): Promise<{
        user: import("../users/dto").UserResponseDto;
        token: string;
        refreshToken: string;
    }>;
    refreshTokens(user: CurrentUserDto): Promise<{
        token: string;
        refreshToken: string;
    }>;
    refreshTokensLegacy(user: CurrentUserDto): Promise<{
        token: string;
        refreshToken: string;
    }>;
    logout(userId: string): Promise<void>;
    forgotPassword(dto: ForgotPasswordDto): Promise<{
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    verifyEmail(body: {
        token: string;
    }): Promise<{
        message: string;
    }>;
    getMe(userId: string): Promise<{
        user: UserProfileDto;
    }>;
}
export {};
