import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

import { QueueName } from '../consumers/QueueName';

/**
 * Central registry for ChatWoot queues backed by direct @InjectQueue bindings.
 */
@Injectable()
export class QueueRegistry {
  private readonly queues: Record<QueueName, Queue>;

  constructor(
    @InjectQueue(QueueName.SCHEDULED_MESSAGE_CLEANUP)
    private readonly scheduledMessageCleanupQueue: Queue,
    @InjectQueue(QueueName.SCHEDULED_CHECK_VERSION)
    private readonly scheduledCheckVersionQueue: Queue,
    @InjectQueue(QueueName.SCHEDULED_CHECK_TIER)
    private readonly scheduledCheckTierQueue: Queue,
    @InjectQueue(QueueName.TASK_CONTACTS_PULL)
    private readonly taskContactsPullQueue: Queue,
    @InjectQueue(QueueName.TASK_MESSAGES_PULL)
    private readonly taskMessagesPullQueue: Queue,
    @InjectQueue(QueueName.BASIQA_SESSION_STATUS)
    private readonly basiqaSessionStatusQueue: Queue,
    @InjectQueue(QueueName.BASIQA_MESSAGE_ANY)
    private readonly basiqaMessageAnyQueue: Queue,
    @InjectQueue(QueueName.BASIQA_MESSAGE_REACTION)
    private readonly basiqaMessageReactionQueue: Queue,
    @InjectQueue(QueueName.BASIQA_MESSAGE_EDITED)
    private readonly basiqaMessageEditedQueue: Queue,
    @InjectQueue(QueueName.BASIQA_MESSAGE_REVOKED)
    private readonly basiqaMessageRevokedQueue: Queue,
    @InjectQueue(QueueName.BASIQA_MESSAGE_ACK)
    private readonly basiqaMessageAckQueue: Queue,
    @InjectQueue(QueueName.BASIQA_CALL_RECEIVED)
    private readonly basiqaCallReceivedQueue: Queue,
    @InjectQueue(QueueName.BASIQA_CALL_ACCEPTED)
    private readonly basiqaCallAcceptedQueue: Queue,
    @InjectQueue(QueueName.BASIQA_CALL_REJECTED)
    private readonly basiqaCallRejectedQueue: Queue,
    @InjectQueue(QueueName.INBOX_MESSAGE_CREATED)
    private readonly inboxMessageCreatedQueue: Queue,
    @InjectQueue(QueueName.INBOX_MESSAGE_UPDATED)
    private readonly inboxMessageUpdatedQueue: Queue,
    @InjectQueue(QueueName.INBOX_CONVERSATION_CREATED)
    private readonly inboxConversationCreatedQueue: Queue,
    @InjectQueue(QueueName.INBOX_CONVERSATION_STATUS_CHANGED)
    private readonly inboxConversationStatusChangedQueue: Queue,
    @InjectQueue(QueueName.INBOX_MESSAGE_DELETED)
    private readonly inboxMessageDeletedQueue: Queue,
    @InjectQueue(QueueName.INBOX_COMMANDS)
    private readonly inboxCommandsQueue: Queue,
  ) {
    // Strictly typed object literal
    this.queues = {
      [QueueName.SCHEDULED_MESSAGE_CLEANUP]: this.scheduledMessageCleanupQueue,
      [QueueName.SCHEDULED_CHECK_VERSION]: this.scheduledCheckVersionQueue,
      [QueueName.SCHEDULED_CHECK_TIER]: this.scheduledCheckTierQueue,
      [QueueName.TASK_CONTACTS_PULL]: this.taskContactsPullQueue,
      [QueueName.TASK_MESSAGES_PULL]: this.taskMessagesPullQueue,
      [QueueName.BASIQA_SESSION_STATUS]: this.basiqaSessionStatusQueue,
      [QueueName.BASIQA_MESSAGE_ANY]: this.basiqaMessageAnyQueue,
      [QueueName.BASIQA_MESSAGE_REACTION]: this.basiqaMessageReactionQueue,
      [QueueName.BASIQA_MESSAGE_EDITED]: this.basiqaMessageEditedQueue,
      [QueueName.BASIQA_MESSAGE_REVOKED]: this.basiqaMessageRevokedQueue,
      [QueueName.BASIQA_MESSAGE_ACK]: this.basiqaMessageAckQueue,
      [QueueName.BASIQA_CALL_RECEIVED]: this.basiqaCallReceivedQueue,
      [QueueName.BASIQA_CALL_ACCEPTED]: this.basiqaCallAcceptedQueue,
      [QueueName.BASIQA_CALL_REJECTED]: this.basiqaCallRejectedQueue,
      [QueueName.INBOX_MESSAGE_CREATED]: this.inboxMessageCreatedQueue,
      [QueueName.INBOX_MESSAGE_UPDATED]: this.inboxMessageUpdatedQueue,
      [QueueName.INBOX_CONVERSATION_CREATED]:
        this.inboxConversationCreatedQueue,
      [QueueName.INBOX_CONVERSATION_STATUS_CHANGED]:
        this.inboxConversationStatusChangedQueue,
      [QueueName.INBOX_MESSAGE_DELETED]: this.inboxMessageDeletedQueue,
      [QueueName.INBOX_COMMANDS]: this.inboxCommandsQueue,
    } satisfies Record<QueueName, Queue>;
  }

  queue(name: QueueName): Queue {
    const queue = this.queues[name];
    if (!queue) {
      throw new Error(`Queue ${name} is not registered`);
    }
    return queue;
  }
}
