import { INestApplication, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import {
  SwaggerConfigService,
  SwaggerEnvSchema,
} from '@basiqa/modules/basiqa-swagger/swagger.config';
import { SwaggerConfigurator } from '@basiqa/modules/basiqa-swagger/SwaggerConfigurator';
import { AppBootstrapModule } from '@basiqa/plugins/app.bootstrap.module';
import { AppBootstrapService } from '@basiqa/plugins/AppBootstrapService';
import { BASIQA_WEBHOOKS } from '@basiqa/structures/webhooks';

@Module({
  imports: [
    ConfigModule.forRoot({
      validationSchema: SwaggerEnvSchema,
    }),
    AppBootstrapModule,
  ],
  providers: [SwaggerConfigService],
  exports: [SwaggerConfigService],
})
/**
 * Swagger (OpenAPI) UI at / (WHATSAPP_SWAGGER_ENABLED, default true).
 * Optional global basic auth via WHATSAPP_SWAGGER_USERNAME and WHATSAPP_SWAGGER_PASSWORD;
 * mounts the UI through an app bootstrap hook against the built application.
 */
export class SwaggerEnabledModule {
  constructor(bootstrap: AppBootstrapService) {
    bootstrap.register(function configureSwagger(app: INestApplication) {
      const configurator = new SwaggerConfigurator(app);
      configurator.configure(BASIQA_WEBHOOKS);
    });
  }
}
