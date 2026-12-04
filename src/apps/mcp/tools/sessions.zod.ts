import { z } from 'zod';

import { DtoToZod } from '@basiqa/apps/mcp/schemas/DtoToZod';
import {
  ListSessionsQuery,
  SessionCreateRequest,
  SessionLogoutRequest,
  SessionUpdateRequest,
} from '@basiqa/structures/sessions.dto';

export const SessionNameInput = z.object({
  session: z.string().describe('Session name'),
});

export const SessionListInput = DtoToZod(ListSessionsQuery);

export const SessionCreateInput = DtoToZod(SessionCreateRequest);

export const SessionUpdateInput = DtoToZod(SessionUpdateRequest).extend({
  session: z.string().describe('Session name'),
});

export const SessionLogoutInput = DtoToZod(SessionLogoutRequest).extend({
  session: z.string().describe('Session name'),
});
