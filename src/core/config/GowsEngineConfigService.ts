import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { WhatsappConfigService } from '@basiqa/config.service';
import { BootstrapConfig } from '@basiqa/core/engines/gows/GowsBootstrap';
import { GowsConfig } from '@basiqa/core/engines/gows/session.gows.core';

@Injectable()
export class GowsEngineConfigService {
  constructor(
    protected configService: ConfigService,
    protected whatsappConfigService: WhatsappConfigService,
  ) {}

  getBootstrapConfig(): BootstrapConfig {
    return {
      path: this.configService.get('BASIQA_GOWS_PATH'),
      socket: this.getSocket(),
      pprof: this.whatsappConfigService.debugModeEnabled,
    };
  }

  getSocket() {
    return this.configService.get('BASIQA_GOWS_SOCKET', '/tmp/gows.sock');
  }

  getConfig(): GowsConfig {
    return {
      connection: 'unix:' + this.getSocket(),
    };
  }
}
