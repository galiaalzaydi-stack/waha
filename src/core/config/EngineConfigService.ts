import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { parseBool } from '../../helpers';
import { BASIQAEngine } from '../../structures/enums.dto';
import { getEngineName } from '../../version';

@Injectable()
export class EngineConfigService {
  private logger: Logger;

  constructor(protected configService: ConfigService) {
    this.logger = new Logger('EngineConfigService');
  }

  getDefaultEngineName(): BASIQAEngine {
    const value = getEngineName();
    if (value in BASIQAEngine) {
      return BASIQAEngine[value];
    }
    this.logger.warn(
      `Unknown WhatsApp default engine WHATSAPP_DEFAULT_ENGINE=${value}. Using WEBJS`,
    );
    return BASIQAEngine.WEBJS;
  }

  get shouldPrintQR(): boolean {
    const value = this.configService.get('BASIQA_PRINT_QR', true);
    return parseBool(value);
  }
}
