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
} from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import {
  BuildCallMessagePayload,
  BuildFakeCallMessageId,
  CallMessagePayload,
  ShouldProcessCall,
} from '@basiqa/apps/chatwoot/consumers/basiqa/call.0.base';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { EngineHelper } from '@basiqa/apps/chatwoot/basiqa';
import { RMutexService } from '@basiqa/modules/rmutex/rmutex.service';
import { BASIQAEvents } from '@basiqa/structures/enums.dto';
import { BASIQAWebhookCallRejected } from '@basiqa/structures/webhooks.dto';
import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';
import { WhatsappToMarkdown } from '@basiqa/apps/chatwoot/messages/to/chatwoot/utils/markdown';

@Processor(QueueName.BASIQA_CALL_REJECTED, { concurrency: JOB_CONCURRENCY })
export class BASIQACallRejectedConsumer extends ChatWootBASIQABaseConsumer {
  constructor(
    protected readonly manager: SessionManager,
    log: PinoLogger,
    rmutex: RMutexService,
  ) {
    super(manager, log, rmutex, 'BASIQACallRejectedConsumer');
  }

  ShouldProcess(event: BASIQAWebhookCallRejected): boolean {
    return ShouldProcessCall(event);
  }

  GetChatId(event: BASIQAWebhookCallRejected): string {
    return EngineHelper.CallChatID(event.payload as any);
  }

  async Process(
    job: Job<EventData, any, BASIQAEvents>,
    info: IMessageInfo,
  ): Promise<any> {
    const container = await this.DIContainer(job, job.data.app);
    const event = job.data.event as BASIQAWebhookCallRejected;
    const locale = container.Locale();
    const handler = new CallRejectedMessageHandler(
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
      BASIQAEvents.CALL_REJECTED,
    );
    return await handler.handle(msg);
  }
}

export class CallRejectedMessageHandler extends MessageBaseHandler<CallMessagePayload> {
  protected async getMessage(
    payload: CallMessagePayload,
  ): Promise<ChatWootMessagePartial> {
    const content = this.l
      .key(TKey.WA_TO_CW_CALL_REJECTED)
      .render({ call: payload });

    let private_ = false;
    // GOWS
    if (payload._data.Data?.Tag == 'reject') {
      private_ = true;
    }
    if (payload._data.Reason == 'rejected_elsewhere') {
      private_ = true;
    }
    // WEBJS
    if (payload._data.api) {
      private_ = true;
    }

    return {
      content: WhatsappToMarkdown(content),
      attachments: [],
      private: private_,
    };
  }

  getReplyToWhatsAppID(payload: CallMessagePayload): string | undefined {
    return BuildFakeCallMessageId(payload.callId, BASIQAEvents.CALL_RECEIVED);
  }
}
