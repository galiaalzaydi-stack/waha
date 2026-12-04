import { Injectable } from '@nestjs/common';
import type { WhatsappSession } from '@basiqa/core/abc/session.abc';
import { PluginOptions } from '@basiqa/core/abc/session.plugin';
import { SessionPluginsProvider } from '@basiqa/plugins/SessionPluginsService';
import { MaintainOnlineStatusConfigService } from '@basiqa/modules/basiqa-maintain-online-status/maintain-online-status.config';
import { MaintainOnlineStatusPlugin } from '@basiqa/modules/basiqa-maintain-online-status/MaintainOnlineStatusPlugin';

@Injectable()
export class MaintainOnlineStatusPluginsProvider
  implements SessionPluginsProvider
{
  constructor(private config: MaintainOnlineStatusConfigService) {}

  plugins(session: WhatsappSession): PluginOptions[] {
    return [
      MaintainOnlineStatusPlugin.with({ duration: this.config.duration }, null),
    ];
  }
}
