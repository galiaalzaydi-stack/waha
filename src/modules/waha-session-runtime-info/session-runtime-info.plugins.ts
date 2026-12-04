import { Injectable } from '@nestjs/common';
import type { WhatsappSession } from '@basiqa/core/abc/session.abc';
import { PluginOptions } from '@basiqa/core/abc/session.plugin';
import { SessionRuntimeInfoPlugin } from '@basiqa/modules/basiqa-session-runtime-info/SessionRuntimeInfoPlugin';
import { SessionPluginsProvider } from '@basiqa/plugins/SessionPluginsService';

@Injectable()
export class SessionRuntimeInfoPluginsProvider
  implements SessionPluginsProvider
{
  plugins(session: WhatsappSession): PluginOptions[] {
    return [SessionRuntimeInfoPlugin.with(null, null)];
  }
}
