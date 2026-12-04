import { Module } from '@nestjs/common';
import { WhatsappConfigService } from '@basiqa/config.service';
import { EngineConfigService } from '@basiqa/core/config/EngineConfigService';
import { MediaStorageFactory } from '@basiqa/core/media/MediaStorageFactory';
import { PsqlFilesController } from '@basiqa/core/media/psql/api/psql.files.controller';
import { HttpPathsModule } from '@basiqa/plugins/http.paths.module';
import { HttpPathsService } from '@basiqa/plugins/HttpPathsService';

import { MediaPsqlStorageConfig } from './MediaPsqlStorageConfig';
import { MediaPsqlStorageFactory } from './MediaPsqlStorageFactory';

@Module({
  imports: [HttpPathsModule],
  providers: [
    {
      provide: MediaStorageFactory,
      useExisting: MediaPsqlStorageFactory,
    },
    MediaPsqlStorageFactory,
    WhatsappConfigService,
    EngineConfigService,
    MediaPsqlStorageConfig,
  ],
  exports: [MediaStorageFactory],
  controllers: [PsqlFilesController],
})
export class MediaPsqlStorageModule {
  constructor(config: MediaPsqlStorageConfig, httpPaths: HttpPathsService) {
    httpPaths.register({
      prefix: config.filesUri + '/',
      include: { accessLog: false, metrics: false },
    });
  }
}
