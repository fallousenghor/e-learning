import { ApiProperty } from '@nestjs/swagger';

export class ModuleItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  lessons: number;

  @ApiProperty({ default: false })
  completed: boolean;

  @ApiProperty()
  duration: string;

  @ApiProperty({ default: false })
  locked: boolean;
}

export class FormationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty({ required: false })
  category?: string;

  @ApiProperty()
  professor: string;

  @ApiProperty({ required: false })
  professorId?: string;

  @ApiProperty()
  students: number;

  @ApiProperty()
  duration: string;

  @ApiProperty()
  progress: number;

  @ApiProperty({ enum: ['active', 'draft'] })
  status: string;

  @ApiProperty({ required: false })
  color?: string;

  @ApiProperty()
  description: string;

  @ApiProperty({ required: false, type: [String] })
  trainerIds?: string[];

  @ApiProperty({ type: [ModuleItemDto] })
  modules: ModuleItemDto[];
}
