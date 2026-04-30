import {
  IsEmail,
  IsEnum,
  IsString,
  MinLength,
  Matches,
  IsPhoneNumber,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {
  UserRole,
  AcademicLevel,
  ProfessionalSector,
} from '../../../utils/enums';

export class RegisterDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Password123!' })
  @IsString()
  @MinLength(12)
  @Matches(/(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])/, {
    message:
      'Password must contain at least 1 uppercase, 1 number, and 1 special character',
  })
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: '+221771234567', required: false })
  @IsOptional()
  @IsPhoneNumber('SN')
  phone: string;

  @ApiProperty({ enum: UserRole, required: false, default: UserRole.APPRENANT })
  @IsOptional()
  @IsEnum(UserRole)
  role: UserRole = UserRole.APPRENANT;

  // Champs spécifiques école hybride XAM XAM Elite
  @ApiProperty({ enum: AcademicLevel, required: false })
  @IsOptional()
  @IsEnum(AcademicLevel)
  academicLevel?: AcademicLevel;

  @ApiProperty({ enum: ProfessionalSector, required: false })
  @IsOptional()
  @IsEnum(ProfessionalSector)
  professionalSector?: ProfessionalSector;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  city?: string;
}
