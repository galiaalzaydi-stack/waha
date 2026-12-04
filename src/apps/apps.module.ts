import { AppRuntimeConfig } from '@basiqa/apps/app_sdk/apps/AppRuntime';
import { AppsDisabled } from '@basiqa/apps/apps.module.disabled';
import { AppsEnabled } from '@basiqa/apps/apps.module.enabled';

export const AppsModuleExports = AppRuntimeConfig.Enabled()
  ? AppsEnabled
  : AppsDisabled;
