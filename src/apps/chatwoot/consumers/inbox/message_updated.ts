import { Processor } from '@nestjs/bullmq';
import { JOB_CONCURRENCY } from '@basiqa/apps/app_sdk/constants';
import { ChatWootInboxMessageConsumer } from '@basiqa/apps/chatwoot/consumers/inbox/base';
import { MessageHandler } from '@basiqa/apps/chatwoot/consumers/inbox/message_created';
import { QueueName } from '@basiqa/apps/chatwoot/consumers/QueueName';
import { DIContainer } from '@basiqa/apps/chatwoot/di/DIContainer';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { RMutexService } from '@basiqa/modules/rmutex/rmutex.service';
import { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';

import { BASIQASessionAPI } from '../../../app_sdk/basiqa/BASIQASelf';
import { TKey } from '@basiqa/apps/chatwoot/i18n/templates';

@Processor(QueueName.INBOX_MESSAGE_UPDATED, { concurrency: JOB_CONCURRENCY })
export class ChatWootInboxMessageUpdatedConsumer extends ChatWootInboxMessageConsumer {
  constructor(
    protected readonly manager: SessionManager,
    log: PinoLogger,
    rmutex: RMutexService,
  ) {
    super(manager, log, rmutex, 'ChatWootInboxMessageUpdatedConsumer');
  }

  ErrorHeaderKey(): TKey | null {
    return TKey.WHATSAPP_MESSAGE_SENDING_ERROR;
  }

  protected async Process(container: DIContainer, body, job: Job) {
    const basiqa = container.BASIQASelf();
    const session = new BASIQASessionAPI(job.data.session, basiqa);
    const handler = new MessageHandler(
      container.MessageMappingService(),
      container.Logger(),
      session,
      container.ChatWootConfig(),
      container.Locale(),
      container.MessageStatusService(),
    );
    return await handler.handle(body);
  }
}
