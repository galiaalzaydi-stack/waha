// eslint-disable-next-line @typescript-eslint/no-var-requires
import { getEngineName } from '@basiqa/config';

import {
  getBrowserExecutablePath,
  isChromeExecutablePath,
} from './core/abc/session.browser';
import { BASIQAEngine } from './structures/enums.dto';
import { BASIQAEnvironment } from './structures/environment.dto';

// eslint-disable-next-line @typescript-eslint/no-var-requires
const fs = require('fs');

export enum BASIQAVersion {
  PLUS = 'PLUS',
  CORE = 'CORE',
}

export function getBASIQAVersion(): BASIQAVersion {
  // force core version if env variables set
  const basiqa_version = process.env.BASIQA_VERSION;
  if (basiqa_version && basiqa_version === BASIQAVersion.CORE) {
    return BASIQAVersion.CORE;
  }

  // Check the plus directory exists
  const plusExists = fs.existsSync(`${__dirname}/plus`);
  if (plusExists) {
    return BASIQAVersion.PLUS;
  }

  return BASIQAVersion.CORE;
}

export function getWorker() {
  return { id: process.env.BASIQA_WORKER_ID || null };
}

function getBrowser() {
  return getEngineName() === BASIQAEngine.WEBJS ||
    getEngineName() === BASIQAEngine.WPP
    ? getBrowserExecutablePath()
    : null;
}

function getPlatform() {
  return `${process.platform}/${process.arch}`;
}

export const VERSION: BASIQAEnvironment = {
  version: '2026.11.1',
  engine: getEngineName(),
  tier: getBASIQAVersion(),
  browser: getBrowser(),
  platform: getPlatform(),
  worker: getWorker(),
};

export const IsChrome = VERSION.browser
  ? isChromeExecutablePath(VERSION.browser)
  : false;

export { getEngineName };
