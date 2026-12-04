import { Processor } from '@nestjs/bullmq';
import { JOB_CONCURRENCY } from '@basiqa/apps/app_sdk/constants';
import { SendAttachment } from '@basiqa/apps/chatwoot/client/types';
import { QueueName } from '@basiqa/apps/chatwoot/consumers/QueueName';
import { EventData } from '@basiqa/apps/chatwoot/consumers/types';
import {
  ChatWootMessagePartial,
  ChatWootBASIQABaseConsumer,
  IMessageInfo,
} from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import { MessageBaseHandler } from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import { BASIQASessionAPI } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { parseMessageIdSerialized } from '@basiqa/core/utils/ids';
import { RMutexService } from '@basiqa/modules/rmutex/rmutex.service';
import { BASIQAEngine, BASIQAEvents } from '@basiqa/structures/enums.dto';
import { WAMessageReaction, WAReaction } from '@basiqa/structures/responses.dto';
import { BASIQAWebhookMessageReaction } from '@basiqa/structures/webhooks.dto';
import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';
import { EngineHelper } from '@basiqa/apps/chatwoot/basiqa';

@Processor(QueueName.BASIQA_MESSAGE_REACTION, { concurrency: JOB_CONCURRENCY })
export class BASIQAMessageReactionConsumer extends ChatWootBASIQABaseConsumer {
  constructor(
    protected readonly manager: SessionManager,
    log: PinoLogger,
    rmutex: RMutexService,
  ) {
    super(manager, log, rmutex, 'BASIQAMessageReactionConsumer');
  }

  GetChatId(event: BASIQAWebhookMessageReaction): string {
    if (
      event.environment?.engine == BASIQAEngine.WEBJS ||
      event.environment?.engine == BASIQAEngine.WPP
    ) {
      // chat in "to" field for WEBJS for message.reaction
      // probably we need to set it to "from"
      // but for backward compatability we do this
      return event.payload.to;
    }
    return EngineHelper.ChatID(event.payload);
  }

  async Process(
    job: Job<EventData, any, BASIQAEvents>,
    info: IMessageInfo,
  ): Promise<any> {
    const container = await this.DIContainer(job, job.data.app);
    const event: BASIQAWebhookMessageReaction = job.data.event as any;
    const session = new BASIQASessionAPI(event.session, container.BASIQASelf());
    const handler = new MessageReactionHandler(
      job,
      container.MessageMappingService(),
      container.ContactConversationService(),
      container.Logger(),
      info,
      session,
      container.Locale(),
      container.BASIQASelf(),
      container.OutgoingMode(),
    );
    return await handler.handle(event.payload);
  }
}

export class MessageReactionHandler extends MessageBaseHandler<WAMessageReaction> {
  protected async getMessage(
    payload: WAMessageReaction,
  ): Promise<ChatWootMessagePartial> {
    const reaction = payload.reaction as WAReaction;
    const emoji = reaction.text;
    let content: string;
    if (emoji) {
      content = this.l.key(TKey.WHATSAPP_REACTION_ADDED).render({
        emoji: emoji,
      });
    } else {
      content = this.l.key(TKey.WHATSAPP_REACTION_REMOVED).render();
    }
    return {
      content: content,
      attachments: [],
      private: undefined,
    };
  }

  getReplyToWhatsAppID(payload: WAMessageReaction) {
    const reaction = payload.reaction as WAReaction;
    const messageId = reaction.messageId;
    const key = parseMessageIdSerialized(messageId, false);
    return key.id;
  }
}
