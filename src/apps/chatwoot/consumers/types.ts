import { BASIQAWebhook } from '@basiqa/structures/webhooks.dto';

export interface InboxData {
  session: string;
  app: string;
  body: any;
}

export interface EventData {
  app: string;
  event: BASIQAWebhook;
}

export interface ScheduledData {
  app: string;
  session: string;
}
