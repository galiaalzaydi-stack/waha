import { PluginEvent } from '@basiqa/core/abc/session.plugin.events';
import { PluginHook } from '@basiqa/core/abc/session.plugin.hooks';
import { SessionPlugin } from '@basiqa/core/abc/session.plugin';
import { BASIQAEvents } from '@basiqa/structures/enums.dto';
import { MessageSource } from '@basiqa/structures/responses.dto';
import * as NodeCache from 'node-cache';
import { Observable } from 'rxjs';

/**
 * Remembers ids of messages sent via API ("message.sent" hook)
 * and answers "message.source" lookups:
 * - MessageSource.API if the id is in the cache
 * - undefined otherwise, so other taps (or the caller's APP fallback) decide
 */
export class MessageSourceCachePlugin extends SessionPlugin {
  private sentMessageIds: NodeCache = new NodeCache({
    stdTTL: 10 * 60, // 10 minutes
  });

  @PluginEvent(BASIQAEvents.SESSION_STATUS)
  onSessionStatus(events$: Observable<any>) {
    events$.subscribe({
      complete: () => {
        this.close();
      },
    });
  }

  @PluginHook((hooks) => hooks.message.sent)
  saveSentMessageId(id: string) {
    if (!id) {
      return;
    }
    this.sentMessageIds.set(id, true);
  }

  @PluginHook((hooks) => hooks.message.source)
  getMessageSource(id: string): MessageSource | undefined {
    if (!id) {
      return undefined;
    }
    const api = this.sentMessageIds.has(id);
    if (api) {
      return MessageSource.API;
    }
    return undefined;
  }

  private close() {
    this.logger.debug('Closing sent message ids cache');
    this.sentMessageIds.flushAll();
    this.sentMessageIds.close();
  }
}
