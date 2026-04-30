import { ApiProperty } from '@nestjs/swagger';

export class ProfessorResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string; // fullName

  @ApiProperty()
  email: string;

  @ApiProperty({ required: false })
  avatar?: string;

  @ApiProperty()
  speciality: string;

  @ApiProperty({ type: [String] })
  formations: string[];

  @ApiProperty()
  students: number;

  @ApiProperty({ enum: ['active', 'inactive'] })
  status: string;

  @ApiProperty()
  joined: string;

  // Additional fields for internal use
  @ApiProperty({ required: false })
  firstName?: string;

  @ApiProperty({ required: false })
  lastName?: string;

  @ApiProperty({ required: false })
  phone?: string;

  @ApiProperty({ required: false })
  bio?: string;

  @ApiProperty({ required: false })
  academicLevel?: string;

  @ApiProperty({ required: false })
  professionalSector?: string;

  @ApiProperty({ required: false })
  domains?: Array<{
    id: string;
    name: string;
    slug: string;
  }>;

  @ApiProperty({ required: false })
  courses?: Array<{
    id: string;
    title: string;
    domain: { id: string; name: string };
  }>;
}
