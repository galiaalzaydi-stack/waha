import { McpController } from '@basiqa/apps/mcp/decorators/controller';
import { Tool } from '@basiqa/apps/mcp/decorators/tool';
import { BASIQASelf } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';

export class PingTools extends McpController {
  constructor(api: BASIQASelf) {
    super(api);
  }

  @Tool('ping', {
    title: 'Ping the server',
    description: 'Check if the BASIQA server is alive and responding',
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
    },
  })
  async ping() {
    return this.textRequest({
      method: 'GET',
      url: '/ping',
    });
  }
}
