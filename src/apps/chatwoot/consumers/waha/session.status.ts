import type { conversation_message_create } from '@devlikeapro/chatwoot-sdk/dist/models/conversation_message_create';
import { Processor } from '@nestjs/bullmq';
import { JOB_CONCURRENCY } from '@basiqa/apps/app_sdk/constants';
import { ContactConversationService } from '@basiqa/apps/chatwoot/client/ContactConversationService';
import { AttachmentFromBuffer } from '@basiqa/apps/chatwoot/client/messages';
import { MessageType } from '@basiqa/apps/chatwoot/client/types';
import { QueueName } from '@basiqa/apps/chatwoot/consumers/QueueName';
import { EventData } from '@basiqa/apps/chatwoot/consumers/types';
import {
  ChatWootBASIQABaseConsumer,
  IMessageInfo,
} from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import { Locale } from '@basiqa/apps/chatwoot/i18n/locale';
import { BASIQASelf } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';
import { SessionStatusEmoji } from '@basiqa/apps/chatwoot/emoji';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { RMutexService } from '@basiqa/modules/rmutex/rmutex.service';
import { BASIQAEvents, BASIQASessionStatus } from '@basiqa/structures/enums.dto';
import { BASIQAWebhookSessionStatus } from '@basiqa/structures/webhooks.dto';
import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';
import { waitUntil } from '@basiqa/utils/promiseTimeout';

@Processor(QueueName.BASIQA_SESSION_STATUS, { concurrency: JOB_CONCURRENCY })
export class BASIQASessionStatusConsumer extends ChatWootBASIQABaseConsumer {
  constructor(
    protected readonly manager: SessionManager,
    log: PinoLogger,
    rmutex: RMutexService,
  ) {
    super(manager, log, rmutex, 'BASIQASessionStatusConsumer');
  }

  GetChatId(event: any): string {
    return 'session.status';
  }

  async Process(
    job: Job<EventData, any, BASIQAEvents>,
    info: IMessageInfo,
  ): Promise<any> {
    const container = await this.DIContainer(job, job.data.app);
    const handler = new SessionStatusHandler(
      container.ContactConversationService(),
      container.Locale(),
      container.BASIQASelf(),
    );
    return await handler.handle(job.data.event as any);
  }
}

const RECOVER_TIME_MS = 10_000;
const CHECK_STATUS_INTERVAL_MS = 2_000;

export class SessionStatusHandler {
  constructor(
    private repo: ContactConversationService,
    private l: Locale,
    private basiqa: BASIQASelf,
  ) {}

  async handle(data: BASIQAWebhookSessionStatus) {
    const payload = data.payload;
    let text = '';
    const current = payload.statuses?.at(-1);
    const previous = payload.statuses?.at(-2);
    const older = payload.statuses?.at(-3);
    switch (payload.status) {
      case BASIQASessionStatus.STARTING:
        // WORKING => STARTING [=> WORKING]
        if (previous?.status == BASIQASessionStatus.WORKING) {
          // if previous is WORKING - wait, give time to recover
          const recovered = await waitUntil(
            async () => {
              const response = await this.basiqa.get(data.session);
              return response.status == BASIQASessionStatus.WORKING;
            },
            CHECK_STATUS_INTERVAL_MS,
            RECOVER_TIME_MS,
          );
          if (recovered) {
            // Current status is WORKING, no needs for an alert
            return;
          }
        }
        break;
      case BASIQASessionStatus.WORKING:
        // WORKING => STARTING => WORKING
        if (
          previous?.status == BASIQASessionStatus.STARTING &&
          older?.status == BASIQASessionStatus.WORKING
        ) {
          if (current?.timestamp - previous?.timestamp < RECOVER_TIME_MS) {
            // Session got recovered fast, no needs to notify about that
            return;
          }
        }
        text = this.l.key(TKey.APP_SESSION_STATUS_WORKING).r({
          name: data.me?.pushName || 'Unknown',
          id: data.me?.id || 'No phone number',
        });
        break;
      case BASIQASessionStatus.STOPPED:
        try {
          // Check the session is yet in STOPPED status.
          // In case of server restarts,
          //  the consumer can process STOPPED after STARTING/WORKING
          const response = await this.basiqa.get(data.session);
          if (response.status != BASIQASessionStatus.STOPPED) {
            return;
          }
        } catch (_) {}
        text = this.l.key(TKey.APP_SESSION_STATUS_ERROR).r();
        text += '\n\n';
        text += this.l.key(TKey.APP_HELP_REMINDER).r();
        text += '\n\n';
        break;
      case BASIQASessionStatus.FAILED:
        text = this.l.key(TKey.APP_SESSION_STATUS_ERROR).r();
        text += '\n\n';
        text += this.l.key(TKey.APP_HELP_REMINDER).r();
        text += '\n\n';
        break;
      case BASIQASessionStatus.SCAN_QR_CODE:
        text = this.l.key(TKey.APP_SESSION_SCAN_QR_CODE).r();
    }
    //
    // Report Status Change if required
    //
    const conversation = await this.repo.InboxNotifications();
    const emoji = SessionStatusEmoji(data.payload.status);
    const activity = this.l.key(TKey.APP_SESSION_STATUS_CHANGE).r({
      emoji: emoji,
      session: data.session,
      status: data.payload.status,
    });
    await conversation.activity(activity);

    if (text) {
      const message: conversation_message_create = {
        content: text,
        message_type: MessageType.INCOMING as any,
      };
      await conversation.send(message);
    }

    // Send QR to the inbox
    if (payload.status === BASIQASessionStatus.SCAN_QR_CODE) {
      const buffer = await this.basiqa.qr(data.session);
      const message = AttachmentFromBuffer(buffer, 'qr.jpg');
      message.message_type = MessageType.INCOMING;
      return await conversation.send(message);
    }
  }
}
