import { Processor } from '@nestjs/bullmq';
import { JOB_CONCURRENCY } from '@basiqa/apps/app_sdk/constants';
import { QueueName } from '@basiqa/apps/chatwoot/consumers/QueueName';
import { EventData } from '@basiqa/apps/chatwoot/consumers/types';
import {
  ChatWootMessagePartial,
  ChatWootBASIQABaseConsumer,
  IMessageInfo,
  MessageBaseHandler,
} from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { RMutexService } from '@basiqa/modules/rmutex/rmutex.service';
import { BASIQAEvents } from '@basiqa/structures/enums.dto';
import {
  BASIQAWebhookMessageEdited,
  WAMessageEditedBody,
} from '@basiqa/structures/webhooks.dto';
import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';

import { BASIQASessionAPI } from '../../../app_sdk/basiqa/BASIQASelf';
import {
  MessageEdited,
  MessageToChatWootConverter,
  resolveProtoMessage,
} from '@basiqa/apps/chatwoot/messages/to/chatwoot';
import { EngineHelper } from '@basiqa/apps/chatwoot/basiqa';

@Processor(QueueName.BASIQA_MESSAGE_EDITED, { concurrency: JOB_CONCURRENCY })
export class BASIQAMessageEditedConsumer extends ChatWootBASIQABaseConsumer {
  constructor(
    protected readonly manager: SessionManager,
    log: PinoLogger,
    rmutex: RMutexService,
  ) {
    super(manager, log, rmutex, 'BASIQAMessageEditedConsumer');
  }

  GetChatId(event: BASIQAWebhookMessageEdited): string {
    return EngineHelper.ChatID(event.payload);
  }

  async Process(
    job: Job<EventData, any, BASIQAEvents>,
    info: IMessageInfo,
  ): Promise<any> {
    const container = await this.DIContainer(job, job.data.app);
    const event: BASIQAWebhookMessageEdited = job.data.event as any;
    const session = new BASIQASessionAPI(event.session, container.BASIQASelf());
    const handler = new MessageEditedHandler(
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

class MessageEditedHandler extends MessageBaseHandler<WAMessageEditedBody> {
  protected async getMessage(
    payload: WAMessageEditedBody,
  ): Promise<ChatWootMessagePartial> {
    const protoMessage = resolveProtoMessage(payload._data);
    const converter: MessageToChatWootConverter = new MessageEdited(this.l);
    return converter.convert(payload, protoMessage);
  }

  getReplyToWhatsAppID(payload: WAMessageEditedBody): string {
    return payload.editedMessageId;
  }
}
