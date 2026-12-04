import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BasicAuthFunction } from '@basiqa/core/auth/basicAuth';
import {
  PrometheusConfigService,
  PrometheusEnvSchema,
} from '@basiqa/modules/basiqa-prometheus/prometheus.config';
import { PrometheusController } from '@basiqa/modules/basiqa-prometheus/prometheus.controller';
import { EventMetricsSubscriber } from '@basiqa/modules/basiqa-prometheus/prometheus.events.subscriber';
import { HttpMetricsMiddleware } from '@basiqa/modules/basiqa-prometheus/prometheus.http.middleware';
import { BasiqaMetrics } from '@basiqa/modules/basiqa-prometheus/prometheus.metrics';
import { SessionMetricsCollector } from '@basiqa/modules/basiqa-prometheus/prometheus.sessions.collector';
import { HttpPathsModule } from '@basiqa/plugins/http.paths.module';
import { HttpPathsService } from '@basiqa/plugins/HttpPathsService';

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: PrometheusEnvSchema,
    }),
    HttpPathsModule,
  ],
  providers: [
    PrometheusConfigService,
    BasiqaMetrics,
    HttpMetricsMiddleware,
    SessionMetricsCollector,
    EventMetricsSubscriber,
  ],
  controllers: [PrometheusController],
})
/**
 * Prometheus metrics endpoint (BASIQA_PROMETHEUS_ENABLED=True).
 * Serves GET /metrics (BASIQA_PROMETHEUS_PATH) with process, HTTP, session and message metrics;
 * optional basic auth via BASIQA_PROMETHEUS_USERNAME and BASIQA_PROMETHEUS_PASSWORD.
 */
export class PrometheusModule implements NestModule {
  constructor(
    private config: PrometheusConfigService,
    httpPaths: HttpPathsService,
  ) {
    httpPaths.register({
      prefix: this.config.path,
      include: { accessLog: false, authBasic: false, metrics: false },
    });
  }

  configure(consumer: MiddlewareConsumer) {
    const credentials = this.config.credentials;
    if (credentials) {
      const username = credentials[0];
      const password = credentials[1];
      consumer
        .apply(BasicAuthFunction(username, password))
        .forRoutes(this.config.path);
    }
    consumer.apply(HttpMetricsMiddleware).forRoutes('api', 'mcp');
  }
}
