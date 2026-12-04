import { z } from 'zod';
import { DtoToZod } from '@basiqa/apps/mcp/schemas/DtoToZod';
import { BASIQASessionPresence } from '@basiqa/structures/presence.dto';

const SessionField = z.string().describe('Session name');
const ChatIdField = z.string().describe('Chat ID (e.g. 111111111111111@lid)');

export const PresenceSessionInput = z.object({ session: SessionField });

export const PresenceSetInput = DtoToZod(BASIQASessionPresence).extend({
  session: SessionField,
});

export const PresenceChatInput = z.object({
  session: SessionField,
  chatId: ChatIdField,
});
