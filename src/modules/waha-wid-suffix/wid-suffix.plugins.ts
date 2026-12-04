import { Injectable } from '@nestjs/common';
import type { WhatsappSession } from '@basiqa/core/abc/session.abc';
import { PluginOptions } from '@basiqa/core/abc/session.plugin';
import { WidEnsureSuffixPlugin } from '@basiqa/modules/basiqa-wid-suffix/WidEnsureSuffixPlugin';
import { SessionPluginsProvider } from '@basiqa/plugins/SessionPluginsService';

@Injectable()
export class WidSuffixPluginsProvider implements SessionPluginsProvider {
  plugins(session: WhatsappSession): PluginOptions[] {
    return [WidEnsureSuffixPlugin.with(null, null)];
  }
}
