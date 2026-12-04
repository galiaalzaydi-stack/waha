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
import { BASIQASessionAPI } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { parseMessageIdSerialized } from '@basiqa/core/utils/ids';
import { RMutexService } from '@basiqa/modules/rmutex/rmutex.service';
import { BASIQAEvents } from '@basiqa/structures/enums.dto';
import { WAMessage } from '@basiqa/structures/responses.dto';
import { BASIQAWebhookMessageAny } from '@basiqa/structures/webhooks.dto';
import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import {
  FacebookAdMessage,
  EventMessage,
  PixMessage,
  LocationMessage,
  MessageToChatWootConverter,
  PollMessage,
  ListMessage,
  ShareContactMessage,
  StatusReplyMessage,
  TextMessage,
  UnsupportedMessage,
  AlbumMessage,
  resolveProtoMessage,
} from '@basiqa/apps/chatwoot/messages/to/chatwoot';
import { EngineHelper } from '@basiqa/apps/chatwoot/basiqa';
import { HasMediaWithNoMediaMessage } from '@basiqa/apps/chatwoot/messages/to/chatwoot/HasMediaWithNoMediaMessage';
import { Conversation } from '@basiqa/apps/chatwoot/client/Conversation';
import { ShouldMarkAsReadOnPhoneReply } from '@basiqa/apps/chatwoot/consumers/basiqa/message.any.utils';

@Processor(QueueName.BASIQA_MESSAGE_ANY, { concurrency: JOB_CONCURRENCY })
export class BASIQAMessageAnyConsumer extends ChatWootBASIQABaseConsumer {
  constructor(
    protected readonly manager: SessionManager,
    log: PinoLogger,
    rmutex: RMutexService,
  ) {
    super(manager, log, rmutex, 'BASIQAMessageAnyConsumer');
  }

  GetChatId(event: BASIQAWebhookMessageAny): string {
    return EngineHelper.ChatID(event.payload);
  }

  async Process(
    job: Job<EventData, any, BASIQAEvents>,
    info: IMessageInfo,
  ): Promise<any> {
    const container = await this.DIContainer(job, job.data.app);
    const event: BASIQAWebhookMessageAny = job.data.event as any;
    const session = new BASIQASessionAPI(event.session, container.BASIQASelf());
    const handler = new MessageAnyHandler(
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
    handler.markAsReadOnPhoneReply =
      container.ChatWootConfig().conversations.markAsReadOnPhoneReply;
    return await handler.handle(event.payload);
  }
}

export class MessageAnyHandler extends MessageBaseHandler<WAMessage> {
  public shouldLogUnsupported: boolean = false;
  public markAsReadOnPhoneReply: boolean = false;

  protected async afterMessageCreated(
    payload: WAMessage,
    conversation: Conversation,
  ): Promise<void> {
    if (!this.markAsReadOnPhoneReply) {
      return;
    }
    if (this.historyMessage) {
      return;
    }
    if (!ShouldMarkAsReadOnPhoneReply(payload)) {
      return;
    }
    await this.repo.markConversationAsSeenByAgent(conversation.conversationId);
  }

  protected async getMessage(
    payload: WAMessage,
  ): Promise<ChatWootMessagePartial> {
    let converter: MessageToChatWootConverter;
    let msg: ChatWootMessagePartial;
    const protoMessage = resolveProtoMessage(payload._data);

    // Check for Facebook Ad first - but let it use the normal flow later
    converter = new FacebookAdMessage(this.l, this.logger);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new StatusReplyMessage(
      this.l,
      this.logger,
      this.basiqa,
      this.job,
      this.session,
    );
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new TextMessage(this.l, this.logger, this.basiqa, this.job);
    msg = await converter.convert(payload, null);
    if (msg) {
      return msg;
    }

    converter = new LocationMessage(this.l);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new ShareContactMessage(this.l, this.logger);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new PollMessage(this.l);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new ListMessage(this.l);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new EventMessage(this.l);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new PixMessage(this.l, this.logger);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new AlbumMessage(this.l);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new HasMediaWithNoMediaMessage(this.l, this.job);
    msg = await converter.convert(payload, protoMessage);
    if (msg) {
      return msg;
    }

    converter = new UnsupportedMessage(this.l, this.job);
    msg = await converter.convert(payload, protoMessage);
    if (this.shouldLogUnsupported) {
      this.logger.warn(
        `UnsupportedMessage:\n${JSON.stringify(payload, null, 2)}`,
      );
    }
    return msg;
  }

  getReplyToWhatsAppID(payload: WAMessage): string {
    const replyTo = payload.replyTo;
    if (!replyTo) {
      return undefined;
    }
    if (!replyTo.id) {
      return undefined;
    }
    const key = parseMessageIdSerialized(replyTo.id, true);
    return key.id;
  }
}
