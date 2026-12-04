import ArgentinePhoneNumbersAppModule from '@basiqa/apps/argentine-phone-numbers/app.module';
import { ApiTags } from '@nestjs/swagger';
import BrazilianPhoneNumbersAppModule from '@basiqa/apps/brazilian-phone-numbers/app.module';
import { AppModule } from '@basiqa/apps/app_sdk/apps/definition';
import { AppApiTag } from '@basiqa/apps/app_sdk/apps/openapi';
import CallsAppModule from '@basiqa/apps/calls/app.module';
import ChatWootAppModule from '@basiqa/apps/chatwoot/app.module';
import McpAppModule from '@basiqa/apps/mcp/app.module';
import MexicanPhoneNumbersAppModule from '@basiqa/apps/mexican-phone-numbers/app.module';
import PhoneNumbersAppModule from '@basiqa/apps/phone-numbers/app.module';

/**
 * Registry of available apps.
 * Add new apps here - the rest of app_sdk works off this list.
 */
const APPS: AppModule[] = [
  ArgentinePhoneNumbersAppModule,
  BrazilianPhoneNumbersAppModule,
  CallsAppModule,
  ChatWootAppModule,
  McpAppModule,
  MexicanPhoneNumbersAppModule,
  PhoneNumbersAppModule,
];

// Tag every app controller with the app's OpenAPI tag ("🧩 Apps: {Title}") from AppModule.openapi,
// so controllers do not declare @ApiTags themselves (they cannot import their own app.module - require cycle).
for (const app of APPS) {
  for (const controller of app.nestjs.controllers) {
    ApiTags(AppApiTag(app.openapi))(controller);
  }
}

export function GetApps(): AppModule[] {
  return APPS;
}

export function GetApp(name: string): AppModule | undefined {
  return APPS.find((app) => app.name === name);
}
