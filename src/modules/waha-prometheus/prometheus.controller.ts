import { Controller, Get, Header, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { getPrometheusPath } from '@basiqa/modules/basiqa-prometheus/prometheus.config';
import { BasiqaMetrics } from '@basiqa/modules/basiqa-prometheus/prometheus.metrics';
import { SessionMetricsCollector } from '@basiqa/modules/basiqa-prometheus/prometheus.sessions.collector';
import { Response } from 'express';

@Controller(getPrometheusPath())
@ApiTags('🔍 Observability')
export class PrometheusController {
  constructor(
    private metrics: BasiqaMetrics,
    private collector: SessionMetricsCollector,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary: 'Prometheus metrics',
    description:
      'Prometheus text exposition format. ' +
      'Enable with BASIQA_PROMETHEUS_ENABLED=True, configure with BASIQA_PROMETHEUS_* environment variables.',
  })
  async get(@Res() response: Response): Promise<void> {
    await this.collector.collect();
    const body = await this.metrics.render();
    response.set('Content-Type', this.metrics.contentType);
    response.send(body);
  }
}
