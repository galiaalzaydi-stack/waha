export enum QueueName {
  //
  // Scheduled
  //
  SCHEDULED_MESSAGE_CLEANUP = 'chatwoot.scheduled | message.cleanup',
  SCHEDULED_CHECK_VERSION = 'chatwoot.scheduled | check.version',
  SCHEDULED_CHECK_TIER = 'chatwoot.scheduled | check.tier',

  //
  // Task
  //
  TASK_CONTACTS_PULL = 'chatwoot.task | contacts.pull',
  TASK_MESSAGES_PULL = 'chatwoot.task | messages.pull',

  //
  // BASIQA Events
  //
  BASIQA_SESSION_STATUS = 'chatwoot.basiqa | session.status',
  BASIQA_MESSAGE_ANY = 'chatwoot.basiqa | message.any',
  BASIQA_MESSAGE_REACTION = 'chatwoot.basiqa | message.reaction',
  BASIQA_MESSAGE_EDITED = 'chatwoot.basiqa | message.edited',
  BASIQA_MESSAGE_REVOKED = 'chatwoot.basiqa | message.revoked',
  BASIQA_MESSAGE_ACK = 'chatwoot.basiqa | message.ack',
  BASIQA_CALL_RECEIVED = 'chatwoot.basiqa | call.received',
  BASIQA_CALL_ACCEPTED = 'chatwoot.basiqa | call.accepted',
  BASIQA_CALL_REJECTED = 'chatwoot.basiqa | call.rejected',
  //
  // ChatWoot Events - Real
  //
  INBOX_MESSAGE_CREATED = 'chatwoot.inbox | message_created',
  INBOX_MESSAGE_UPDATED = 'chatwoot.inbox | message_updated',
  INBOX_CONVERSATION_CREATED = 'chatwoot.inbox | conversation_created',
  INBOX_CONVERSATION_STATUS_CHANGED = 'chatwoot.inbox | conversation_status_changed',
  //
  // ChatWoot Events - Artificial
  //
  INBOX_MESSAGE_DELETED = 'chatwoot.inbox | message_deleted',
  INBOX_COMMANDS = 'chatwoot.inbox | commands',
}

export enum FlowProducerName {
  MESSAGES_PULL_FLOW = 'messages.pull.flow',
}
