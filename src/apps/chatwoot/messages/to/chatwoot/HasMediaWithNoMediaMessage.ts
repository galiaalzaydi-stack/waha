import { JobLink } from '@basiqa/apps/app_sdk/JobUtils';
import { Locale } from '@basiqa/apps/chatwoot/i18n/locale';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';
import { Job } from 'bullmq';
import { ChatWootMessagePartial } from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import type { proto } from '@adiwajshing/baileys';
import { WAMessage } from '@basiqa/structures/responses.dto';
import { MessageToChatWootConverter } from '@basiqa/apps/chatwoot/messages/to/chatwoot';

export class HasMediaWithNoMediaMessage implements MessageToChatWootConverter {
  constructor(
    private readonly locale: Locale,
    private readonly job: Job,
  ) {}

  convert(
    payload: WAMessage,
    protoMessage: proto.Message | null,
  ): ChatWootMessagePartial {
    void protoMessage;
    if (!payload.hasMedia) {
      return null;
    }

    const content = this.locale.r(
      'whatsapp.to.chatwoot.message.has.media.no.media',
      {
        content: null,
        details: JobLink(this.job),
      },
    );

    return {
      content,
      attachments: [],
      private: true,
    };
  }
}
