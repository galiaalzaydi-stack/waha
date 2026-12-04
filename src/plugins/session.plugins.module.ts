import { Module } from '@nestjs/common';
import { SessionPluginsService } from '@basiqa/plugins/SessionPluginsService';

@Module({
  providers: [SessionPluginsService],
  exports: [SessionPluginsService],
})
export class SessionPluginsModule {}
