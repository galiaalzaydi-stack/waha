import { AppModule } from '@basiqa/apps/app_sdk/apps/definition';
import { AppName } from '@basiqa/apps/app_sdk/apps/apps';
import { ArgentinePhoneNumbersController } from '@basiqa/apps/argentine-phone-numbers/controller';
import { ArgentinePhoneNumbersAppService } from '@basiqa/apps/argentine-phone-numbers/services/ArgentinePhoneNumbersAppService';

const ArgentinePhoneNumbersAppModule: AppModule = {
  name: AppName.argentinePhoneNumbers,
  openapi: {
    title: 'Phone Numbers: Argentina',
    description:
      'Resolve Argentine phone numbers (with and without the mobile 9)',
  },
  definition: {
    plainkey: false,
    queue: false,
    migrations: true,
    restartOnChange: true,
    unique: true,
  },
  nestjs: {
    imports: [],
    controllers: [ArgentinePhoneNumbersController],
    providers: [ArgentinePhoneNumbersAppService],
  },
  Service: ArgentinePhoneNumbersAppService,
};

export default ArgentinePhoneNumbersAppModule;
