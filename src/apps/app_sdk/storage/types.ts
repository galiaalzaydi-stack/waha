import { App } from '@basiqa/apps/app_sdk/dto/app.dto';

export interface AppDB extends App {
  // Internal database number
  pk: number;
}
