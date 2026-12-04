import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import { BASIQAPresenceStatus } from './enums.dto';

export class BASIQAPresenceData {
  @ApiProperty({
    description: 'Chat ID - participant or contact id',
    example: '111111111111111@lid',
  })
  participant: string;

  lastKnownPresence: BASIQAPresenceStatus;
  @ApiProperty({
    example: 1686568773,
  })
  lastSeen?: number;
}
export class BASIQAChatPresences {
  @ApiProperty({
    description: 'Chat ID - either group id or contact id',
    example: '111111111111111@lid',
  })
  id: string;

  presences: BASIQAPresenceData[];
}

export class BASIQASessionPresence {
  presence: BASIQAPresenceStatus;

  @ApiPropertyOptional({
    description:
      'Chat ID - either group id or contact id. Required for chat-related presence statuses; omit for ONLINE/OFFLINE.',
    example: '111111111111111@lid',
  })
  chatId?: string;
}
