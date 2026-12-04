import { IMediaStorage } from '@basiqa/core/media/IMediaStorage';
import { Logger } from 'pino';

export abstract class MediaStorageFactory {
  abstract build(name: string, logger: Logger): Promise<IMediaStorage>;
}
