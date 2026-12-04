import { Injectable } from '@nestjs/common';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { Request, Response } from 'express';
import { WMcpServer } from './mcp.server';
import { SendTools } from './tools/send.tools';
import { AuthTools } from '@basiqa/apps/mcp/tools/auth.tools';
import { SessionTools } from '@basiqa/apps/mcp/tools/sessions.tools';
import { ChatTools } from '@basiqa/apps/mcp/tools/chats.tools';
import { BASIQASelf } from '@basiqa/apps/app_sdk/basiqa/BASIQASelf';
import { ApiTools } from '@basiqa/apps/mcp/tools/api.tools';
import { AppsTools } from '@basiqa/apps/mcp/tools/apps.tools';
import { CallTools } from '@basiqa/apps/mcp/tools/calls.tools';
import { ChannelTools } from '@basiqa/apps/mcp/tools/channels.tools';
import { ContactTools } from '@basiqa/apps/mcp/tools/contacts.tools';
import { GroupTools } from '@basiqa/apps/mcp/tools/groups.tools';
import { LabelTools } from '@basiqa/apps/mcp/tools/labels.tools';
import { LidTools } from '@basiqa/apps/mcp/tools/lids.tools';
import { PingTools } from '@basiqa/apps/mcp/tools/ping.tools';
import { PresenceTools } from '@basiqa/apps/mcp/tools/presence.tools';
import { ProfileTools } from '@basiqa/apps/mcp/tools/profile.tools';
import { StatusTools } from '@basiqa/apps/mcp/tools/status.tools';
import { ServerTools } from '@basiqa/apps/mcp/tools/server.tools';
import { ProxyTools } from '@basiqa/apps/mcp/tools/proxy.tools';
import { KeysTools } from '@basiqa/apps/mcp/tools/keys.tools';

@Injectable()
export class McpService {
  async handlePost(req: Request, res: Response) {
    const apiKey = req.headers['x-api-key'] as string | undefined;
    const api = new BASIQASelf(apiKey);
    const server = new WMcpServer([
      new PingTools(api),
      new SendTools(api),
      new AuthTools(api),
      new SessionTools(api),
      new ChatTools(api),
      new ApiTools(api),
      new CallTools(api),
      new ChannelTools(api),
      new ContactTools(api),
      new GroupTools(api),
      new LabelTools(api),
      new LidTools(api),
      new PresenceTools(api),
      new ProfileTools(api),
      new StatusTools(api),
      new ServerTools(api),
      new ProxyTools(api),
      new KeysTools(api),
      new AppsTools(api),
    ]);
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined, // stateless
    });

    res.on('close', () => {
      transport.close();
      server.close();
    });

    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  }
}
