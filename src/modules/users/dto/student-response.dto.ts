import { ApiProperty } from '@nestjs/swagger';

export class StudentResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string; // fullName

  @ApiProperty()
  email: string;

  @ApiProperty({ required: false })
  avatar?: string; // avatarUrl or initials

  @ApiProperty({ type: [String] })
  formations: string[];

  @ApiProperty()
  progress: Record<string, number>;

  @ApiProperty({ enum: ['active', 'inactive'] })
  status: string;

  @ApiProperty()
  joined: string;

  // Additional fields that might be used by admin views
  @ApiProperty({ required: false })
  firstName?: string;

  @ApiProperty({ required: false })
  lastName?: string;

  @ApiProperty({ required: false })
  phone?: string;

  @ApiProperty({ required: false })
  city?: string;

  @ApiProperty({ required: false })
  country?: string;

  @ApiProperty({ required: false })
  totalProgress?: number;

  @ApiProperty({ required: false })
  activeEnrollments?: number;

  @ApiProperty({ required: false })
  certificatesCount?: number;
}
