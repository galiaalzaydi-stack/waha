import { BASIQASelf } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';
import { Locale } from '@basiqa/apps/chatwoot/i18n/locale';
import { Conversation } from '../client/Conversation';
import { ILogger } from '@basiqa/apps/app_sdk/ILogger';
import { FlowProducer, Queue } from 'bullmq';
import { InboxData } from '@basiqa/apps/chatwoot/consumers/types';
import { QueueRegistry } from '@basiqa/apps/chatwoot/services/QueueRegistry';

export interface CommandContext {
  data: InboxData;
  logger: ILogger;
  l: Locale;
  basiqa: BASIQASelf;
  conversation: Conversation;
  queues: {
    registry: QueueRegistry;
    contactsPull: Queue;
    messagesPull: Queue;
  };
  flows: {
    messagesPull: FlowProducer;
  };
}
