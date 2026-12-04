import { Injectable } from '@nestjs/common';
import type { WhatsappSession } from '@basiqa/core/abc/session.abc';
import { PluginOptions } from '@basiqa/core/abc/session.plugin';
import { MessageSourceCachePlugin } from '@basiqa/modules/basiqa-message-source/MessageSourceCachePlugin';
import { SessionPluginsProvider } from '@basiqa/plugins/SessionPluginsService';

@Injectable()
export class MessageSourcePluginsProvider implements SessionPluginsProvider {
  plugins(session: WhatsappSession): PluginOptions[] {
    return [MessageSourceCachePlugin.with(null, null)];
  }
}
