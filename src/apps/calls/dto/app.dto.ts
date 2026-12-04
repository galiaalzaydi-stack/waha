import { App } from '@basiqa/apps/app_sdk/dto/app.dto';
import { CallsAppConfig } from '@basiqa/apps/calls/dto/config.dto';
import { Type } from 'class-transformer';

export class CallsAppDto extends App<CallsAppConfig> {
  @Type(() => CallsAppConfig)
  config: CallsAppConfig;
}
