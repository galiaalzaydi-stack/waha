import { AppsService } from '@basiqa/apps/app_sdk/services/IAppsService';
import { AppsDisabledService } from '@basiqa/apps/app_sdk/services/AppsDisabledService';
import { UniqueAppResolver } from '@basiqa/apps/app_sdk/services/UniqueAppResolver';
import { AppsController } from '@basiqa/apps/app_sdk/api/apps.controller';
import { ChatwootLocalesController } from '@basiqa/apps/chatwoot/api/chatwoot.locales.controller';

export const AppsDisabled = {
  providers: [
    {
      provide: AppsService,
      useClass: AppsDisabledService,
    },
    UniqueAppResolver,
  ],
  imports: [],
  controllers: [AppsController, ChatwootLocalesController],
};
