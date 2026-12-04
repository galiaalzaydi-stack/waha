import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { WhatsappConfigService } from '@basiqa/config.service';
import { MediaLocalStorageConfig } from '@basiqa/core/media/local/MediaLocalStorageConfig';
import { MediaLocalStorageFactory } from '@basiqa/core/media/local/MediaLocalStorageFactory';
import { MediaStorageFactory } from '@basiqa/core/media/MediaStorageFactory';
import { HttpPathsModule } from '@basiqa/plugins/http.paths.module';
import { HttpPathsService } from '@basiqa/plugins/HttpPathsService';

@Module({
  imports: [
    HttpPathsModule,
    ServeStaticModule.forRootAsync({
      imports: [],
      extraProviders: [MediaLocalStorageConfig, WhatsappConfigService],
      inject: [MediaLocalStorageConfig],
      useFactory: (config: MediaLocalStorageConfig) => {
        return [
          {
            rootPath: config.filesFolder,
            serveRoot: config.filesUri,
          },
        ];
      },
    }),
  ],
  providers: [
    {
      provide: MediaStorageFactory,
      useClass: MediaLocalStorageFactory,
    },
    WhatsappConfigService,
    MediaLocalStorageConfig,
  ],
  exports: [MediaStorageFactory],
})
export class MediaLocalStorageModule {
  constructor(config: MediaLocalStorageConfig, httpPaths: HttpPathsService) {
    httpPaths.register({
      prefix: config.filesUri + '/',
      include: { accessLog: false, metrics: false },
    });
  }
}
