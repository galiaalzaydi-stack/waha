import { Injectable } from '@nestjs/common';
import { Auth } from '@basiqa/core/auth/config';
import { parseBool } from '@basiqa/helpers';
import * as Joi from 'joi';
import { InjectPinoLogger, PinoLogger } from 'nestjs-pino';

enum Env {
  BASIQA_DASHBOARD_ENABLED = 'BASIQA_DASHBOARD_ENABLED',
  BASIQA_DASHBOARD_USERNAME = 'BASIQA_DASHBOARD_USERNAME',
  BASIQA_DASHBOARD_PASSWORD = 'BASIQA_DASHBOARD_PASSWORD',
}

const DASHBOARD_URI = '/dashboard';

export const DashboardEnvSchema = Joi.object({
  [Env.BASIQA_DASHBOARD_ENABLED]: Joi.boolean()
    .truthy('1', 'yes')
    .falsy('0', 'no'),
  [Env.BASIQA_DASHBOARD_USERNAME]: Joi.string().allow(''),
  [Env.BASIQA_DASHBOARD_PASSWORD]: Joi.string().allow(''),
});

export function isDashboardEnabled(env: NodeJS.ProcessEnv): boolean {
  const value = env[Env.BASIQA_DASHBOARD_ENABLED];
  if (!value) {
    return true;
  }
  return parseBool(value);
}

export function getDashboardUri(): string {
  return DASHBOARD_URI;
}

@Injectable()
export class DashboardConfigService {
  public dashboardUri = getDashboardUri();

  constructor(
    @InjectPinoLogger('DashboardConfigService')
    protected logger: PinoLogger,
  ) {}

  get credentials(): [string, string] | null {
    const user = Auth.dashboard.username.value || '';
    const password = Auth.dashboard.password.value || '';
    if (!user && !password) {
      return null;
    }
    if ((user && !password) || (!user && password)) {
      this.logger.warn(
        'Set up both BASIQA_DASHBOARD_USERNAME and BASIQA_DASHBOARD_PASSWORD ' +
          'to enable dashboard authentication.',
      );
      return null;
    }
    return [user, password];
  }
}
