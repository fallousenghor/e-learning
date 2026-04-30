import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import {
  PromoCodeService,
  CreatePromoCodeDto,
  UpdatePromoCodeDto,
} from './promo-code.service';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../../utils/enums';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('promo-codes')
@Controller('promo-codes')
export class PromoCodeController {
  constructor(private readonly promoCodeService: PromoCodeService) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get()
  async findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Query('activeOnly') activeOnly = false,
  ) {
    return this.promoCodeService.findAll(
      Number(page),
      Number(limit),
      activeOnly === true,
    );
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async findOne(@Param('id') id: string) {
    return this.promoCodeService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  async create(@Body() dto: CreatePromoCodeDto) {
    return this.promoCodeService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async update(@Param('id') id: string, @Body() dto: UpdatePromoCodeDto) {
    return this.promoCodeService.update(id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  async remove(@Param('id') id: string) {
    return this.promoCodeService.remove(id);
  }

  @Public()
  @Post('validate')
  async validate(
    @Body() body: { code: string; purchaseAmount: number; userId?: string },
  ) {
    return this.promoCodeService.validate(
      body.code,
      body.purchaseAmount,
      body.userId,
    );
  }
}
