import { Injectable } from '@nestjs/common';
import { UniqueAppResolver } from '@basiqa/apps/app_sdk/services/UniqueAppResolver';
import { ArgentinePhoneNumbersAppConfig } from '@basiqa/apps/argentine-phone-numbers/dto';
import { ArgentinePhoneNumberRules } from '@basiqa/apps/argentine-phone-numbers/rules/ArgentinePhoneNumberRules';
import { ArgentinePhoneNumbersCacheRepository } from '@basiqa/apps/argentine-phone-numbers/storage/ArgentinePhoneNumbersCacheRepository';
import { PhoneNumberRule } from '@basiqa/apps/phone-numbers/rules/PhoneNumberRule';
import { PhoneNumbersAppServiceBase } from '@basiqa/apps/phone-numbers/services/PhoneNumbersAppServiceBase';

@Injectable()
export class ArgentinePhoneNumbersAppService extends PhoneNumbersAppServiceBase<ArgentinePhoneNumbersAppConfig> {
  protected readonly Repository = ArgentinePhoneNumbersCacheRepository;

  constructor(resolver: UniqueAppResolver) {
    super(resolver);
  }

  protected rules(config: ArgentinePhoneNumbersAppConfig): PhoneNumberRule[] {
    void config;
    return ArgentinePhoneNumberRules();
  }
}
