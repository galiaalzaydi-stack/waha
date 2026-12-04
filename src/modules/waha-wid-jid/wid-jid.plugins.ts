import { Injectable } from '@nestjs/common';
import { getEngineName } from '@basiqa/config';
import type { WhatsappSession } from '@basiqa/core/abc/session.abc';
import { PluginOptions } from '@basiqa/core/abc/session.plugin';
import { WidToJIDPlugin } from '@basiqa/modules/basiqa-wid-jid/WidToJIDPlugin';
import { SessionPluginsProvider } from '@basiqa/plugins/SessionPluginsService';
import { BASIQAEngine } from '@basiqa/structures/enums.dto';

// Engines working with the native JID format - 11111111111@s.whatsapp.net
const JID_ENGINES: string[] = [BASIQAEngine.NOWEB, BASIQAEngine.GOWS];

/**
 * Engine requires full jid format (@s.whatsapp.net)
 */
export function isJidEngine(env: NodeJS.ProcessEnv): boolean {
  return JID_ENGINES.includes(getEngineName());
}

@Injectable()
export class WidJIDPluginsProvider implements SessionPluginsProvider {
  plugins(session: WhatsappSession): PluginOptions[] {
    return [WidToJIDPlugin.with(null, null)];
  }
}
