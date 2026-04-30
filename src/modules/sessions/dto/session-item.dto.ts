import { ApiProperty } from '@nestjs/swagger';

export class SessionItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  formation: string; // domain/course name

  @ApiProperty()
  date: string; // YYYY-MM-DD

  @ApiProperty()
  time: string; // HH:MM

  @ApiProperty()
  duration: string; // e.g., "2h 30min"

  @ApiProperty({ enum: ['live', 'replay'] })
  type: 'live' | 'replay';

  @ApiProperty()
  attendees: number; // currentParticipants

  @ApiProperty({ required: false })
  meetingUrl?: string;

  @ApiProperty({ required: false })
  location?: string;
}
