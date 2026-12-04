import { ChatWootMessagePartial } from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import { Locale } from '@basiqa/apps/chatwoot/i18n/locale';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';
import { MessageToChatWootConverter } from '@basiqa/apps/chatwoot/messages/to/chatwoot';
import { isEmptyString } from '@basiqa/apps/chatwoot/messages/to/chatwoot/utils/text';
import { WhatsappToMarkdown } from '@basiqa/apps/chatwoot/messages/to/chatwoot/utils/markdown';
import type { proto } from '@adiwajshing/baileys';
import { WAMessage } from '@basiqa/structures/responses.dto';

export class EventMessage implements MessageToChatWootConverter {
  constructor(private readonly l: Locale) {}

  convert(
    payload: WAMessage,
    protoMessage: proto.Message | null,
  ): ChatWootMessagePartial | null {
    const eventMessage = protoMessage?.eventMessage;
    if (!eventMessage) {
      return null;
    }

    const formattedEventMessage = {
      ...eventMessage,
      startTime: this.l.FormatTimestamp(eventMessage.startTime),
      endTime: this.l.FormatTimestamp(eventMessage.endTime),
    };

    const content = this.l.key(TKey.WA_TO_CW_MESSAGE_EVENT).r({
      payload,
      message: {
        eventMessage: formattedEventMessage,
      },
    });

    if (isEmptyString(content)) {
      return null;
    }

    return {
      content: WhatsappToMarkdown(content),
      attachments: [],
      private: undefined,
    };
  }
}
