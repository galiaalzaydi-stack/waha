import { Processor } from '@nestjs/bullmq';
import { JOB_CONCURRENCY } from '@basiqa/apps/app_sdk/constants';
import { BASIQASessionAPI } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';
import { QueueName } from '@basiqa/apps/chatwoot/consumers/QueueName';
import { EventData } from '@basiqa/apps/chatwoot/consumers/types';
import {
  ChatWootMessagePartial,
  ChatWootBASIQABaseConsumer,
  IMessageInfo,
  MessageBaseHandler,
  MessageBaseHandlerPayload,
} from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import {
  BuildCallMessagePayload,
  CallMessagePayload,
  ShouldProcessCall,
} from '@basiqa/apps/chatwoot/consumers/basiqa/call.0.base';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { EngineHelper } from '@basiqa/apps/chatwoot/basiqa';
import { RMutexService } from '@basiqa/modules/rmutex/rmutex.service';
import { BASIQAEvents } from '@basiqa/structures/enums.dto';
import { BASIQAWebhookCallReceived } from '@basiqa/structures/webhooks.dto';
import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';
import { CallData } from '@basiqa/structures/calls.dto';
import { WhatsappToMarkdown } from '@basiqa/apps/chatwoot/messages/to/chatwoot/utils/markdown';

@Processor(QueueName.BASIQA_CALL_RECEIVED, { concurrency: JOB_CONCURRENCY })
export class BASIQACallReceivedConsumer extends ChatWootBASIQABaseConsumer {
  constructor(
    protected readonly manager: SessionManager,
    log: PinoLogger,
    rmutex: RMutexService,
  ) {
    super(manager, log, rmutex, 'BASIQACallReceivedConsumer');
  }

  ShouldProcess(event: BASIQAWebhookCallReceived): boolean {
    return ShouldProcessCall(event);
  }

  GetChatId(event: BASIQAWebhookCallReceived): string {
    return EngineHelper.CallChatID(event.payload as any);
  }

  async Process(
    job: Job<EventData, any, BASIQAEvents>,
    info: IMessageInfo,
  ): Promise<any> {
    const container = await this.DIContainer(job, job.data.app);
    const event = job.data.event as BASIQAWebhookCallReceived;
    const locale = container.Locale();
    const handler = new CallReceivedMessageHandler(
      job,
      container.MessageMappingService(),
      container.ContactConversationService(),
      container.Logger(),
      info,
      new BASIQASessionAPI(event.session, container.BASIQASelf()),
      locale,
      container.BASIQASelf(),
      container.OutgoingMode(),
    );
    const msg = BuildCallMessagePayload(
      event.payload,
      event.event as BASIQAEvents.CALL_RECEIVED,
    );
    return await handler.handle(msg);
  }
}

export class CallReceivedMessageHandler extends MessageBaseHandler<CallMessagePayload> {
  protected async getMessage(
    payload: MessageBaseHandlerPayload & CallData,
  ): Promise<ChatWootMessagePartial> {
    const content = this.l
      .key(TKey.WA_TO_CW_CALL_RECEIVED)
      .render({ call: payload });
    return {
      content: WhatsappToMarkdown(content),
      attachments: [],
      private: false,
    };
  }

  getReplyToWhatsAppID(
    payload: MessageBaseHandlerPayload & CallData,
  ): string | undefined {
    // No reply required for the first call received
    return undefined;
  }
}
