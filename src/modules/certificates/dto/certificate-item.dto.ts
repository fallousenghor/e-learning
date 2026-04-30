import { ApiProperty } from '@nestjs/swagger';

export class CertificateItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  student: string; // full name

  @ApiProperty()
  formation: string; // domain name

  @ApiProperty()
  date: string;

  @ApiProperty()
  score: number;

  @ApiProperty()
  avatar: string; // user initials or avatarUrl

  // Additional optional fields
  @ApiProperty({ required: false })
  certificateNumber?: string;

  @ApiProperty({ enum: ['COMPLETION','SUCCESS','EXCELLENCE','INTERNSHIP','PARTICIPATION'], required: false })
  type?: string;

  @ApiProperty({ required: false })
  certificateUrl?: string;

  @ApiProperty({ required: false })
  verificationToken?: string;
}
