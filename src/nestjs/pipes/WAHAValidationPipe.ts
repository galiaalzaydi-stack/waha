import {
  ArgumentMetadata,
  ValidationPipe,
  ValidationPipeOptions,
} from '@nestjs/common';
import { parseBool } from '@basiqa/helpers';

// So we can change it to True during development and testing
const BASIQA_HTTP_STRICT_MODE = parseBool(process.env.BASIQA_HTTP_STRICT_MODE);

export class BASIQAValidationPipe extends ValidationPipe {
  constructor(options?: ValidationPipeOptions) {
    options = options || {};
    options.transform = true;
    options.whitelist = true;
    options.forbidNonWhitelisted = BASIQA_HTTP_STRICT_MODE;
    super(options);
  }

  async transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type === 'query' && value && typeof value === 'object') {
      delete value['x-api-key'];
    }
    return super.transform(value, metadata);
  }
}
