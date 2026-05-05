import {
  Controller,
  Get,
  Post,
  Param,
  UseGuards,
  Query,
  Res,
  ForbiddenException,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { CertificateService } from './certificate.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Response } from 'express';
import { RenderCertificateDto } from './dto/render-certificate.dto';

@ApiTags('certificates')
@Controller('certificates')
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get()
  async findByUser(
    @CurrentUser('id') currentUserId: string,
    @CurrentUser('role') currentUserRole: UserRole,
    @Query('userId') userId?: string,
  ) {
    if (currentUserRole === UserRole.ADMIN && !userId) {
      return this.certificateService.findAll();
    }

    if (userId && currentUserRole !== UserRole.ADMIN && userId !== currentUserId) {
      throw new ForbiddenException(
        'Only admins can view another user certificates',
      );
    }

    const targetUserId =
      currentUserRole === UserRole.ADMIN && userId ? userId : currentUserId;
    return this.certificateService.findByUser(targetUserId);
  }

  @Public()
  @Get('verify/:token')
  @ApiParam({ name: 'token' })
  async verify(@Param('token') token: string) {
    return this.certificateService.verify(token);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('user/:userId')
  async findByUserLegacy(@Param('userId') userId: string) {
    return this.certificateService.findByUser(userId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post('render/preview')
  async previewRenderedCertificate(@Body() payload: RenderCertificateDto) {
    return this.certificateService.previewCertificateFromPayload(payload);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post('render/download')
  async downloadRenderedCertificate(
    @Body() payload: RenderCertificateDto,
    @Res() res: Response,
  ) {
    const pdfBuffer =
      await this.certificateService.downloadCertificateFromPayload(payload);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="certificate-${payload.certificateNumber || 'preview'}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    res.send(pdfBuffer);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser('id') currentUserId: string,
    @CurrentUser('role') currentUserRole: UserRole,
  ) {
    return this.certificateService.findOneForUser(
      id,
      currentUserId,
      currentUserRole,
    );
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get(':id/preview')
  @ApiParam({ name: 'id', format: 'uuid' })
  async preview(
    @Param('id') id: string,
    @CurrentUser('id') currentUserId: string,
    @CurrentUser('role') currentUserRole: UserRole,
  ) {
    await this.certificateService.findOneForUser(
      id,
      currentUserId,
      currentUserRole,
    );
    return this.certificateService.previewCertificate(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('generate')
  async generate(
    @Query() query: { userId: string; domainId: string; enrollmentId: string },
  ) {
    return this.certificateService.generateCertificate(
      query.userId,
      query.domainId,
      query.enrollmentId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get(':id/download')
  @ApiParam({ name: 'id', format: 'uuid' })
  async download(
    @Param('id') id: string,
    @CurrentUser('id') currentUserId: string,
    @CurrentUser('role') currentUserRole: UserRole,
    @Res() res: Response,
  ) {
    const certificate = await this.certificateService.findOneForUser(
      id,
      currentUserId,
      currentUserRole,
    );
    const pdfBuffer = await this.certificateService.downloadCertificate(id);

    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="certificate-${certificate.certificateNumber || id}.pdf"`,
      'Content-Length': pdfBuffer.length,
    });

    res.send(pdfBuffer);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post(':id/revoke')
  @ApiParam({ name: 'id', format: 'uuid' })
  async revoke(@Param('id') id: string) {
    return this.certificateService.revoke(id);
  }
}
