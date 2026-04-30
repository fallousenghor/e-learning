import { ApiProperty } from '@nestjs/swagger';

export class UserProfileDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty({ required: false })
  firstName?: string;

  @ApiProperty({ required: false })
  lastName?: string;

  @ApiProperty({ required: false })
  avatarUrl?: string;

  @ApiProperty({ enum: ['ADMIN', 'FORMATEUR', 'APPRENANT', 'RESPONSABLE_DOMAINE'] })
  role: string;

  @ApiProperty({ enum: ['ACTIVE', 'INACTIVE', 'SUSPENDED', 'GRADUATED'] })
  status: string;

  @ApiProperty({ required: false })
  bio?: string;

  @ApiProperty({ required: false })
  phone?: string;

  @ApiProperty({ required: false })
  address?: string;

  @ApiProperty({ required: false })
  city?: string;

  @ApiProperty({ required: false })
  country?: string;

  @ApiProperty({ required: false })
  academicLevel?: string;

  @ApiProperty({ required: false })
  professionalSector?: string;

  @ApiProperty({ enum: ['ONLINE', 'IN_PERSON', 'HYBRID'] })
  learningMode: string;

  @ApiProperty()
  fullName: string;

  @ApiProperty({ type: [Object], required: false })
  enrollments?: Array<{
    id: string;
    enrollmentType: string;
    learningMode: string;
    enrollmentDate: string;
    startDate?: string;
    endDate?: string;
    status: string;
    progress: number;
    paymentStatus: string;
    domain: {
      id: string;
      name: string;
      slug: string;
    };
  }>;

  @ApiProperty({ type: [Object], required: false })
  certificates?: Array<{
    id: string;
    certificateNumber: string;
    type: string;
    certificateUrl?: string;
    issuedAt: string;
    status: string;
    finalScore?: number;
    domain: {
      id: string;
      name: string;
    };
  }>;

  @ApiProperty({ type: [Object], required: false })
  domains?: Array<{
    id: string;
    name: string;
    slug: string;
    currentStudents: number;
  }>;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}
