import { z } from 'zod';
import { BASIQASelf } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';
import { McpController } from '@basiqa/apps/mcp/decorators/controller';
import { Tool } from '@basiqa/apps/mcp/decorators/tool';
import { RejectCallInput } from '@basiqa/apps/mcp/tools/calls.zod';

export class CallTools extends McpController {
  constructor(api: BASIQASelf) {
    super(api);
  }

  @Tool('calls-reject', {
    title: 'Reject incoming call',
    description: 'Reject an incoming WhatsApp call',
    inputSchema: RejectCallInput,
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
    },
  })
  async rejectCall({ session, ...body }: z.infer<typeof RejectCallInput>) {
    return this.textRequest({
      method: 'POST',
      url: `/api/${session}/calls/reject`,
      data: body,
    });
  }
}
