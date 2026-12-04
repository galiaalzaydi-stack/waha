import { ApiProperty } from '@nestjs/swagger';
import { CallData } from '@basiqa/structures/calls.dto';
import { EventResponsePayload } from '@basiqa/structures/events.dto';
import { Label, LabelChatAssociation } from '@basiqa/structures/labels.dto';

import { ChatArchiveEvent } from './chats.dto';
import { MessageDestination } from './chatting.dto';
import {
  BASIQAEngine,
  BASIQAEvents,
  BASIQASessionStatus,
  WAMessageAck,
} from './enums.dto';
import { BASIQAEnvironment } from './environment.dto';
import { BASIQAChatPresences } from './presence.dto';
import { ChatIdProperty, MessageIdProperty } from './properties.dto';
import { WAMessage, WAMessageReaction } from './responses.dto';
import { MeInfo } from './sessions.dto';

export class WAMessageAckBody {
  @MessageIdProperty()
  id: string;

  @ChatIdProperty()
  from: string;

  @ChatIdProperty()
  to: string;

  @ChatIdProperty()
  participant: string;

  fromMe: boolean;
  ack: WAMessageAck;
  ackName: string;

  _data?: any;
}

export class WAGroupPayload {
  @ApiProperty({
    description: 'ID that represents the groupNotification',
  })
  id: any;

  @ApiProperty({
    description: 'Unix timestamp for when the groupNotification was created',
  })
  timestamp: number;

  @ChatIdProperty({
    description: 'ID for the Chat that this groupNotification was sent for',
  })
  chatId: string;

  @ApiProperty({
    description: 'ContactId for the user that produced the GroupNotification',
  })
  author: string;

  @ApiProperty({
    description: 'Extra content',
  })
  body: string;

  @ApiProperty({
    description:
      'Contact IDs for the users that were affected by this GroupNotification',
  })
  recipientIds: string[];
}

export class PollVote extends MessageDestination {
  @ApiProperty({
    description: 'Option that user has selected',
    example: ['Awesome!'],
  })
  selectedOptions: string[];

  @ApiProperty({
    description: 'Timestamp, ms',
    example: 1692861369,
  })
  timestamp: number;
}

export class PollVotePayload {
  vote: PollVote;
  poll: MessageDestination;
  _data?: any;
}

export class WAMessageRevokedBody {
  after?: WAMessage;
  before?: WAMessage;

  @ApiProperty({
    description: 'ID of the message that was revoked',
    example: 'A06CA7BB5DD8C8F705628CDB7E3A33C9',
  })
  revokedMessageId?: string;

  _data?: any;
}

export class WAMessageEditedBody extends WAMessage {
  @ApiProperty({
    description: 'ID of the original message that was edited',
    example: 'A06CA7BB5DD8C8F705628CDB7E3A33C9',
  })
  editedMessageId?: string;
}

export class SessionStatusPoint {
  status: BASIQASessionStatus;
  timestamp: number;
}

export class WASessionStatusBody {
  @ApiProperty({
    example: 'default',
  })
  name: string;

  status: BASIQASessionStatus;

  statuses: SessionStatusPoint[];

  @ApiProperty({
    required: false,
    nullable: true,
    description:
      'Extra info that belongs to the current status, null for most of them.\n' +
      'PASSKEY_REQUIRED - the WebAuthn challenge, ' +
      'pass it to navigator.credentials.get({ publicKey: data }).\n' +
      'PASSKEY_CONFIRMATION_REQUIRED - { code } - the code to verify against the phone.\n' +
      'WORKING - { reachoutTimelock } - present when WhatsApp restricts the account ' +
      'from messaging new contacts (the cause of 463 errors on send); ' +
      'the session stays connected and the restriction lifts automatically.',
    example: null,
  })
  data?: any;
}

export class BASIQAWebhook<Payload = any> {
  @ApiProperty({
    example: 'evt_01aaaaaaaaaaaaaaaaaaaaaaaa',
    description:
      'Unique identifier for the event - lower case ULID format. https://github.com/ulid/spec',
  })
  id: string;

  @ApiProperty({
    example: 1634567890123,
    description: 'Unix timestamp (ms) for when the event was created.',
  })
  timestamp: number;

  @ApiProperty({
    example: 'default',
  })
  session: string;

  @ApiProperty({
    example: {
      'user.id': '123',
      'user.email': 'email@example.com',
    },
    description: 'Metadata for the session.',
  })
  metadata?: Record<string, string>;

  @ApiProperty({
    example: BASIQAEngine.WEBJS,
  })
  engine: BASIQAEngine;

  me?: MeInfo;

  environment: BASIQAEnvironment;

  event: BASIQAEvents;

  payload: Payload;
}

export class BASIQAWebhookSessionStatus extends BASIQAWebhook {
  @ApiProperty({
    description: 'The event is triggered when the session status changes.',
  })
  event = BASIQAEvents.SESSION_STATUS;

  payload: WASessionStatusBody;
}

export class BASIQAWebhookMessage extends BASIQAWebhook {
  @ApiProperty({ description: 'Incoming message.' })
  event = BASIQAEvents.MESSAGE;

  payload: WAMessage;
}

export class BASIQAWebhookMessageReaction extends BASIQAWebhook {
  @ApiProperty({
    description:
      'The event is triggered when a user reacts or removes a reaction.',
  })
  event = BASIQAEvents.MESSAGE_REACTION;

  payload: WAMessageReaction;
}

export class BASIQAWebhookMessageAny extends BASIQAWebhook {
  @ApiProperty({
    description: 'Fired on all message creations, including your own.',
  })
  event = BASIQAEvents.MESSAGE_ANY;

  payload: WAMessage;
}

export class BASIQAWebhookMessageAck extends BASIQAWebhook {
  @ApiProperty({
    description:
      'Receive events when server or recipient gets the message, read or played it (contacts only).',
  })
  event = BASIQAEvents.MESSAGE_ACK;

  payload: WAMessageAckBody;
}

export class BASIQAWebhookMessageAckGroup extends BASIQAWebhook {
  @ApiProperty({
    description:
      'Receive events when participants in a group read or play messages.',
  })
  event = BASIQAEvents.MESSAGE_ACK_GROUP;

  payload: WAMessageAckBody;
}

export class BASIQAWebhookMessageRevoked extends BASIQAWebhook {
  @ApiProperty({
    description:
      'The event is triggered when a user, whether it be you or any other participant, ' +
      'revokes a previously sent message.',
  })
  event = BASIQAEvents.MESSAGE_REVOKED;

  payload: WAMessageRevokedBody;
}

export class BASIQAWebhookMessageEdited extends BASIQAWebhook {
  @ApiProperty({
    description:
      'The event is triggered when a user edits a previously sent message.',
  })
  event = BASIQAEvents.MESSAGE_EDITED;

  payload: WAMessageEditedBody;
}

export class BASIQAWebhookStateChange extends BASIQAWebhook {
  @ApiProperty({
    description: 'It’s an internal engine’s state, not session status.',
    deprecated: true,
  })
  event = BASIQAEvents.STATE_CHANGE;

  payload: any;
}

export class BASIQAWebhookGroupJoin extends BASIQAWebhook {
  @ApiProperty({
    description: 'Some one join a group.',
    deprecated: true,
  })
  event = BASIQAEvents.GROUP_JOIN;

  payload: any;
}

export class BASIQAWebhookGroupLeave extends BASIQAWebhook {
  @ApiProperty({
    description: 'Some one left a group.',
    deprecated: true,
  })
  event = BASIQAEvents.GROUP_LEAVE;

  payload: any;
}

export class BASIQAWebhookPresenceUpdate extends BASIQAWebhook {
  @ApiProperty({
    description: 'The most recent presence information for a chat.',
  })
  event = BASIQAEvents.PRESENCE_UPDATE;

  payload: BASIQAChatPresences;
}

export class BASIQAWebhookPollVote extends BASIQAWebhook {
  @ApiProperty({
    description: 'With this event, you receive new votes for the poll sent.',
  })
  event = BASIQAEvents.POLL_VOTE;

  payload: PollVotePayload;
}

export class BASIQAWebhookPollVoteFailed extends BASIQAWebhook {
  @ApiProperty({
    description:
      'There may be cases when it fails to decrypt a vote from the user. ' +
      'Read more about how to handle such events in the documentations.',
  })
  event = BASIQAEvents.POLL_VOTE_FAILED;

  payload: PollVotePayload;
}

export class BASIQAWebhookChatArchive extends BASIQAWebhook {
  @ApiProperty({
    description:
      'The event is triggered when the chat is archived or unarchived',
  })
  event = BASIQAEvents.CHAT_ARCHIVE;

  payload: ChatArchiveEvent;
}

export class BASIQAWebhookCallReceived extends BASIQAWebhook {
  @ApiProperty({
    description:
      'The event is triggered when the call is received by the user.',
  })
  event = BASIQAEvents.CALL_RECEIVED;

  payload: CallData;
}

export class BASIQAWebhookCallAccepted extends BASIQAWebhook {
  @ApiProperty({
    description:
      'The event is triggered when the call is accepted by the user.',
  })
  event = BASIQAEvents.CALL_ACCEPTED;

  payload: CallData;
}

export class BASIQAWebhookCallRejected extends BASIQAWebhook {
  @ApiProperty({
    description:
      'The event is triggered when the call is rejected by the user.',
  })
  event = BASIQAEvents.CALL_REJECTED;

  payload: CallData;
}

export class BASIQAWebhookLabelUpsert extends BASIQAWebhook {
  @ApiProperty({
    description: 'The event is triggered when a label is created or updated',
  })
  event = BASIQAEvents.LABEL_UPSERT;

  payload: Label;
}

export class BASIQAWebhookLabelDeleted extends BASIQAWebhook {
  @ApiProperty({
    description: 'The event is triggered when a label is deleted',
  })
  event = BASIQAEvents.LABEL_DELETED;

  payload: Label;
}

export class BASIQAWebhookLabelChatAdded extends BASIQAWebhook {
  @ApiProperty({
    description: 'The event is triggered when a label is added to a chat',
  })
  event = BASIQAEvents.LABEL_CHAT_ADDED;

  payload: LabelChatAssociation;
}

export class BASIQAWebhookLabelChatDeleted extends BASIQAWebhook {
  @ApiProperty({
    description: 'The event is triggered when a label is deleted from a chat',
  })
  event = BASIQAEvents.LABEL_CHAT_DELETED;

  payload: LabelChatAssociation;
}

export class EnginePayload {
  event: string;
  data: any;
}

export class BASIQAWebhookEventResponse extends BASIQAWebhook {
  @ApiProperty({
    description: 'The event is triggered when the event response is received.',
  })
  event = BASIQAEvents.EVENT_RESPONSE;

  payload: EventResponsePayload;
}

export class BASIQAWebhookEventResponseFailed extends BASIQAWebhook {
  @ApiProperty({
    description:
      'The event is triggered when the event response is failed to decrypt.',
  })
  event = BASIQAEvents.EVENT_RESPONSE_FAILED;

  payload: EventResponsePayload;
}

export class BASIQAWebhookEngineEvent extends BASIQAWebhook {
  @ApiProperty({
    description: 'Internal engine event.',
  })
  event = BASIQAEvents.ENGINE_EVENT;

  payload: EnginePayload;
}
