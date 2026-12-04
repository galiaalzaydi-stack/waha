import { AppModule } from '@basiqa/apps/app_sdk/apps/definition';
import { AppName } from '@basiqa/apps/app_sdk/apps/apps';
import { RegisterAppQueue } from '@basiqa/apps/app_sdk/BullUtils';
import {
  ExponentialRetriesJobOptions,
  JobRemoveOptions,
  merge,
  NoRetriesJobOptions,
} from '@basiqa/apps/app_sdk/constants';
import { MessageCleanupConsumer } from '@basiqa/apps/chatwoot/consumers/scheduled/message.cleanup';
import { CheckTierConsumer } from '@basiqa/apps/chatwoot/consumers/scheduled/check.tier';
import { ChatWootAppService } from '@basiqa/apps/chatwoot/services/ChatWootAppService';
import * as lodash from 'lodash';

import { ChatwootLocalesController } from './api/chatwoot.locales.controller';
import { ChatwootWebhookController } from './api/chatwoot.webhook.controller';
import { ChatWootInboxCommandsConsumer } from './consumers/inbox/commands';
import { ChatWootInboxMessageCreatedConsumer } from './consumers/inbox/message_created';
import { ChatWootInboxMessageDeletedConsumer } from './consumers/inbox/message_deleted';
import { ChatWootInboxMessageUpdatedConsumer } from './consumers/inbox/message_updated';
import { FlowProducerName, QueueName } from './consumers/QueueName';
import { CheckVersionConsumer } from './consumers/scheduled/check.version';
import { BASIQAMessageAnyConsumer } from './consumers/basiqa/message.any';
import { BASIQAMessageEditedConsumer } from './consumers/basiqa/message.edited';
import { BASIQAMessageReactionConsumer } from './consumers/basiqa/message.reaction';
import { BASIQAMessageRevokedConsumer } from './consumers/basiqa/message.revoked';
import { BASIQAMessageAckConsumer } from './consumers/basiqa/message.ack';
import { BASIQASessionStatusConsumer } from './consumers/basiqa/session.status';
import { BASIQACallAcceptedConsumer } from './consumers/basiqa/call.accepted';
import { BASIQACallReceivedConsumer } from './consumers/basiqa/call.received';
import { BASIQACallRejectedConsumer } from './consumers/basiqa/call.rejected';
import { ChatWootQueueService } from './services/ChatWootQueueService';
import { ChatWootScheduleService } from './services/ChatWootScheduleService';
import { ChatWootBASIQAQueueService } from './services/ChatWootBASIQAQueueService';
import { QueueRegistry } from './services/QueueRegistry';
import { ChatWootConversationCreatedConsumer } from './consumers/inbox/conversation_created';
import { ChatWootConversationStatusChangedConsumer } from '@basiqa/apps/chatwoot/consumers/inbox/conversation_status_changed';
import { TaskContactsPullConsumer } from '@basiqa/apps/chatwoot/consumers/task/contacts.pull';
import { TaskMessagesPullConsumer } from '@basiqa/apps/chatwoot/consumers/task/messages.pull';
import { BullModule } from '@nestjs/bullmq';
import { QueueManager } from '@basiqa/apps/chatwoot/services/QueueManager';
import { HttpPathsRegistration } from '@basiqa/plugins/http.paths.module';

const CONTROLLERS = [ChatwootWebhookController, ChatwootLocalesController];

const IMPORTS = lodash.flatten([
  HttpPathsRegistration({
    prefix: '/webhooks/',
    include: { authBasic: false },
  }),
  BullModule.registerFlowProducer({
    name: FlowProducerName.MESSAGES_PULL_FLOW,
  }),
  RegisterAppQueue({
    name: QueueName.SCHEDULED_MESSAGE_CLEANUP,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.SCHEDULED_CHECK_VERSION,
    defaultJobOptions: merge(NoRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.SCHEDULED_CHECK_TIER,
    defaultJobOptions: merge(NoRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.TASK_CONTACTS_PULL,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.TASK_MESSAGES_PULL,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_MESSAGE_ANY,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_MESSAGE_REACTION,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_MESSAGE_EDITED,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_MESSAGE_REVOKED,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_MESSAGE_ACK,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_CALL_RECEIVED,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_CALL_ACCEPTED,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_CALL_REJECTED,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.BASIQA_SESSION_STATUS,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.INBOX_MESSAGE_CREATED,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.INBOX_MESSAGE_UPDATED,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.INBOX_CONVERSATION_CREATED,
    defaultJobOptions: merge(NoRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.INBOX_CONVERSATION_STATUS_CHANGED,
    defaultJobOptions: merge(NoRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.INBOX_MESSAGE_DELETED,
    defaultJobOptions: merge(ExponentialRetriesJobOptions, JobRemoveOptions),
  }),
  RegisterAppQueue({
    name: QueueName.INBOX_COMMANDS,
    defaultJobOptions: merge(NoRetriesJobOptions, JobRemoveOptions),
  }),
]);

const PROVIDERS = [
  ChatWootInboxMessageCreatedConsumer,
  ChatWootInboxMessageUpdatedConsumer,
  ChatWootInboxMessageDeletedConsumer,
  // Conversation events
  ChatWootConversationCreatedConsumer,
  ChatWootConversationStatusChangedConsumer,
  ChatWootInboxCommandsConsumer,
  // Tasks
  TaskContactsPullConsumer,
  TaskMessagesPullConsumer,
  // BASIQA
  BASIQASessionStatusConsumer,
  BASIQAMessageAnyConsumer,
  BASIQAMessageReactionConsumer,
  BASIQAMessageEditedConsumer,
  BASIQAMessageRevokedConsumer,
  BASIQAMessageAckConsumer,
  BASIQACallReceivedConsumer,
  BASIQACallAcceptedConsumer,
  BASIQACallRejectedConsumer,
  // Scheduled
  MessageCleanupConsumer,
  CheckVersionConsumer,
  CheckTierConsumer,
  // Services
  ChatWootBASIQAQueueService,
  ChatWootQueueService,
  ChatWootScheduleService,
  ChatWootAppService,
  QueueRegistry,
  QueueManager,
];

const ChatWootAppModule: AppModule = {
  name: AppName.chatwoot,
  openapi: {
    title: 'Chatwoot',
    description: 'Chatwoot integration',
  },
  definition: {
    plainkey: true,
    queue: true,
    migrations: true,
    restartOnChange: true,
    unique: true,
  },
  nestjs: {
    imports: IMPORTS,
    controllers: CONTROLLERS,
    providers: PROVIDERS,
  },
  Service: ChatWootAppService,
};

export default ChatWootAppModule;
