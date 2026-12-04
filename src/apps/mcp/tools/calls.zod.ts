import { z } from 'zod';
import { DtoToZod } from '@basiqa/apps/mcp/schemas/DtoToZod';
import { RejectCallRequest } from '@basiqa/structures/calls.dto';

export const RejectCallInput = DtoToZod(RejectCallRequest).extend({
  session: z.string().describe('Session name'),
});
