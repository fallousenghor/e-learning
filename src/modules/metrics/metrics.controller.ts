import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { Response } from 'express';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { MetricsService } from './metrics.service';

@ApiTags('metrics')
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metricsService: MetricsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get Prometheus metrics' })
  async getMetrics(@Res() res: Response) {
    const metrics = await this.metricsService.getMetrics();
    res.setHeader('Content-Type', 'text/plain');
    res.status(HttpStatus.OK).send(metrics);
  }

  @Public()
  @Get('json')
  @ApiOperation({ summary: 'Get metrics as JSON' })
  async getMetricsJson(@Res() res: Response) {
    const metrics = await this.metricsService.getMetricsAsJson();
    res.setHeader('Content-Type', 'application/json');
    res.status(HttpStatus.OK).json(metrics);
  }
}
