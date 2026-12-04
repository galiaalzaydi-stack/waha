import { ChatWootMessagePartial } from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import { Locale } from '@basiqa/apps/chatwoot/i18n/locale';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';
import { MessageToChatWootConverter } from '@basiqa/apps/chatwoot/messages/to/chatwoot';
import { WAMessage } from '@basiqa/structures/responses.dto';
import type { proto } from '@adiwajshing/baileys';
import { WhatsappToMarkdown } from '@basiqa/apps/chatwoot/messages/to/chatwoot/utils/markdown';

export class MessageEdited implements MessageToChatWootConverter {
  constructor(private readonly locale: Locale) {}

  convert(
    payload: WAMessage,
    protoMessage: proto.Message | null,
  ): ChatWootMessagePartial | null {
    void protoMessage;
    const formatted = WhatsappToMarkdown(payload.body);
    const content = this.locale
      .key(TKey.MESSAGE_EDITED_IN_WHATSAPP)
      .render({ text: formatted });

    return {
      content,
      attachments: [],
      private: undefined,
    };
  }
}
