import { Injectable } from '@nestjs/common';
import { WhatsappConfigService } from '@basiqa/config.service';
import { parseBool } from '@basiqa/helpers';

@Injectable()
export class MediaS3StorageConfig {
  constructor(private config: WhatsappConfigService) {}

  get region(): string {
    const region = this.config.get('BASIQA_S3_REGION');
    if (!region) {
      throw new Error('BASIQA_S3_REGION is required');
    }
    return region;
  }

  get accessKeyId(): string {
    const accessKeyId = this.config.get('BASIQA_S3_ACCESS_KEY_ID');
    if (!accessKeyId) {
      throw new Error('BASIQA_S3_ACCESS_KEY_ID is required');
    }
    return accessKeyId;
  }

  get secretAccessKey(): string {
    const secretAccessKey = this.config.get('BASIQA_S3_SECRET_ACCESS_KEY');
    if (!secretAccessKey) {
      throw new Error('BASIQA_S3_SECRET_ACCESS_KEY is required');
    }
    return secretAccessKey;
  }

  get endpoint(): string | null {
    return this.config.get('BASIQA_S3_ENDPOINT', null);
  }

  get bucket(): string {
    const bucket = this.config.get('BASIQA_S3_BUCKET');
    if (!bucket) {
      throw new Error('BASIQA_S3_BUCKET is required');
    }
    return bucket;
  }

  get forcePathStyle(): boolean {
    const value = this.config.get('BASIQA_S3_FORCE_PATH_STYLE', 'false');
    return parseBool(value);
  }

  get s3ClientConfig() {
    return {
      region: this.region,
      credentials: {
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey,
      },
      endpoint: this.endpoint,
      forcePathStyle: this.forcePathStyle,
    };
  }

  get s3ProxyFiles() {
    const value = this.config.get('BASIQA_S3_PROXY_FILES', 'false');
    return parseBool(value);
  }
}
