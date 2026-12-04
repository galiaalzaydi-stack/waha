import { Injectable } from '@nestjs/common';
import { IMediaStorage } from '@basiqa/core/media/IMediaStorage';
import { MediaLocalStorage } from '@basiqa/core/media/local/MediaLocalStorage';
import { MediaLocalStorageConfig } from '@basiqa/core/media/local/MediaLocalStorageConfig';
import { MediaStorageFactory } from '@basiqa/core/media/MediaStorageFactory';
import { Logger } from 'pino';

@Injectable()
export class MediaLocalStorageFactory extends MediaStorageFactory {
  constructor(private config: MediaLocalStorageConfig) {
    super();
  }

  async build(name: string, logger: Logger): Promise<IMediaStorage> {
    // Local storage uses the same folder for all sessions
    return new MediaLocalStorage(
      logger,
      this.config.filesFolder,
      this.config.filesURL,
      this.config.filesLifetime,
    );
  }
}
