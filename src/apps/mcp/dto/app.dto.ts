import { App } from '@basiqa/apps/app_sdk/dto/app.dto';
import { McpAppConfig } from '@basiqa/apps/mcp/dto/config.dto';
import { Type } from 'class-transformer';

export class McpAppDto extends App<McpAppConfig> {
  @Type(() => McpAppConfig)
  config: McpAppConfig;
}
