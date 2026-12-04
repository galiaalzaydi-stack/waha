import * as process from 'node:process';

import { parseBool } from '@basiqa/helpers';
import * as basicAuth from 'express-basic-auth';
import { Auth } from '@basiqa/core/auth/config';

export function BullAuthMiddleware() {
  let username = Auth.dashboard.username.value || '';
  let password = Auth.dashboard.password.value || '';
  if (process.env.BASIQA_DASHBOARD_ENABLED) {
    const enabled = parseBool(process.env.BASIQA_DASHBOARD_ENABLED);
    if (!enabled) {
      // Generate a random uuid4 username/password to effectively disable access
      username = 'admin';
      password = crypto.randomUUID();
    }
  }

  return basicAuth({
    challenge: true,
    users: {
      [String(username)]: String(password),
    },
  });
}
