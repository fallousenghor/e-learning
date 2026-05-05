import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class RenderCertificateDto {
  @IsString()
  student: string;

  @IsString()
  formation: string;

  @IsString()
  date: string;

  @IsInt()
  @Min(0)
  @Max(100)
  score: number;

  @IsOptional()
  @IsString()
  certificateNumber?: string;
}
