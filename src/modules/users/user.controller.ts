import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam, ApiOperation } from '@nestjs/swagger';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { StudentResponseDto, ProfessorResponseDto } from './dto/index';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole, UserStatus } from '../../utils/enums';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // ============================================
  // PUBLIC ENDPOINTS
  // ============================================

  // ============================================
  // USER PROFILE ENDPOINTS
  // ============================================

  @Get('profile/:id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Get user profile by ID' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser('id') requestingUserId: string,
    @CurrentUser('role') requestingUserRole: UserRole,
  ) {
    return this.userService.getProfileById(
      id,
      requestingUserId,
      requestingUserRole,
    );
  }

  @Patch('profile/:id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Update user profile' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser('id') requestingUserId: string,
    @CurrentUser('role') requestingUserRole: UserRole,
  ) {
    return this.userService.update(id, dto, requestingUserId, requestingUserRole);
  }

  // ============================================
  // STUDENTS ENDPOINTS (Admin + Professor can view)
  // ============================================

  @Get('students')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'List all students (Admin/Professor)' })
  async getAllStudents(): Promise<StudentResponseDto[]> {
    return this.userService.getAllStudents();
  }

  @Get('students/:id')
  @Roles(UserRole.ADMIN, UserRole.FORMATEUR)
  @UseGuards(RolesGuard)
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Get student details by ID' })
  async getStudentById(@Param('id') id: string): Promise<StudentResponseDto> {
    const student = await this.userService.getStudentById(id);
    if (!student) {
      throw new NotFoundException('Student not found');
    }
    return student;
  }

  // ============================================
  // PROFESSORS ENDPOINTS (Admin only)
  // ============================================

  @Get('professors')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'List all professors (Admin)' })
  async getAllProfessors(): Promise<ProfessorResponseDto[]> {
    return this.userService.getAllProfessors();
  }

  @Get('professors/:id')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Get professor details by ID (Admin)' })
  async getProfessorById(@Param('id') id: string): Promise<ProfessorResponseDto> {
    const professor = await this.userService.getProfessorById(id);
    if (!professor) {
      throw new NotFoundException('Professor not found');
    }
    return professor;
  }

  // ============================================
  // ADMIN ENDPOINTS
  // ============================================

  @Get()
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'List all users (paginated, with search)' })
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('search') search?: string,
  ) {
    return this.userService.findAll(Number(page), Number(limit), search);
  }

  @Post()
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Create new user' })
  async create(@Body() dto: Partial<any>) {
    return this.userService.create(dto);
  }

  @Post('bulk-import')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiOperation({ summary: 'Bulk import users from CSV' })
  async bulkImport(@Body() body: { users: Partial<any>[] }) {
    return this.userService.bulkImport(body.users);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Delete user by ID' })
  async remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  @UseGuards(RolesGuard)
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOperation({ summary: 'Update user status' })
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: UserStatus },
  ) {
    return this.userService.updateStatus(id, body.status);
  }
}
