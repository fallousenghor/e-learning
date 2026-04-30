import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: ['admin', 'professor', 'student'] })
  role: 'admin' | 'professor' | 'student';

  @ApiProperty()
  name: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  avatar: string;

  @ApiProperty({ required: false })
  subject?: string;

  @ApiProperty({ type: [String], required: false })
  formations?: string[];

  @ApiProperty({ required: false })
  status?: 'active' | 'inactive';

  @ApiProperty({ required: false })
  joined?: string;
}
