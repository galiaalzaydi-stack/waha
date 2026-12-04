import { ApiProperty } from '@nestjs/swagger';
import { BASIQAEvents } from '@basiqa/structures/enums.dto';
import {
  GroupV2JoinEvent,
  GroupV2LeaveEvent,
  GroupV2ParticipantsJoinRequestEvent,
  GroupV2ParticipantsTagEvent,
  GroupV2ParticipantsEvent,
  GroupV2UpdateEvent,
} from '@basiqa/structures/groups.events.dto';
import { BASIQAWebhook } from '@basiqa/structures/webhooks.dto';

export class WebhookGroupV2Join extends BASIQAWebhook {
  @ApiProperty({
    description: 'When you joined or were added to a group',
  })
  event = BASIQAEvents.GROUP_V2_JOIN;

  payload: GroupV2JoinEvent;
}

export class WebhookGroupV2Leave extends BASIQAWebhook {
  @ApiProperty({
    description: 'When you left or were removed from a group',
  })
  event = BASIQAEvents.GROUP_V2_LEAVE;

  payload: GroupV2LeaveEvent;
}

export class WebhookGroupV2Update extends BASIQAWebhook {
  @ApiProperty({
    description: 'When group info is updated',
  })
  event = BASIQAEvents.GROUP_V2_UPDATE;

  payload: GroupV2UpdateEvent;
}

export class WebhookGroupV2Participants extends BASIQAWebhook {
  @ApiProperty({
    description: 'When participants changed - join, leave, promote to admin',
  })
  event = BASIQAEvents.GROUP_V2_PARTICIPANTS;

  payload: GroupV2ParticipantsEvent;
}

export class WebhookGroupV2ParticipantsJoinRequest extends BASIQAWebhook {
  @ApiProperty({
    description: 'When a user requests to join a group',
  })
  event = BASIQAEvents.GROUP_V2_PARTICIPANTS_JOIN_REQUEST;

  payload: GroupV2ParticipantsJoinRequestEvent;
}

export class WebhookGroupV2ParticipantsTag extends BASIQAWebhook {
  @ApiProperty({
    description:
      'When a participant sets or removes their member tag in a group',
  })
  event = BASIQAEvents.GROUP_V2_PARTICIPANTS_TAG;

  payload: GroupV2ParticipantsTagEvent;
}
