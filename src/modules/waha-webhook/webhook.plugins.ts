import { Injectable } from '@nestjs/common';
import type { WhatsappSession } from '@basiqa/core/abc/session.abc';
import { PluginOptions } from '@basiqa/core/abc/session.plugin';
import { GlobalWebhookConfig } from '@basiqa/modules/basiqa-webhook/webhook.config';
import { WebhookPlugin } from '@basiqa/modules/basiqa-webhook/WebhookPlugin';
import { SessionPluginsProvider } from '@basiqa/plugins/SessionPluginsService';

@Injectable()
export class WebhookPluginsProvider implements SessionPluginsProvider {
  constructor(private globalWebhook: GlobalWebhookConfig) {}

  plugins(session: WhatsappSession): PluginOptions[] {
    return [WebhookPlugin.with({ webhooks: this.globalWebhook.config }, null)];
  }
}
