import {
  IsEmail,
  IsOptional,
  IsString,
  IsEnum,
  IsPhoneNumber,
  MinLength,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  UserRole,
  UserStatus,
  AcademicLevel,
  ProfessionalSector,
  LearningMode,
} from '../../../utils/enums';

export class UpdateUserDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsPhoneNumber('SN')
  phone?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiProperty({ enum: UserRole, required: false })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;

  @ApiProperty({ enum: UserStatus, required: false })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  emergencyContact?: string;

  @ApiProperty({ enum: AcademicLevel, required: false })
  @IsOptional()
  @IsEnum(AcademicLevel)
  academicLevel?: AcademicLevel;

  @ApiProperty({ enum: ProfessionalSector, required: false })
  @IsOptional()
  @IsEnum(ProfessionalSector)
  professionalSector?: ProfessionalSector;

  @ApiProperty({ enum: LearningMode, required: false })
  @IsOptional()
  @IsEnum(LearningMode)
  learningMode?: LearningMode;

  // Password change (only if user wants to update their password)
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  @MinLength(12)
  @Matches(/(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])/, {
    message:
      'Password must contain at least 1 uppercase, 1 number, and 1 special character',
  })
  newPassword?: string;
}
