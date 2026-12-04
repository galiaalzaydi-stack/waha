import { Injectable } from '@nestjs/common';
import { ListenEventsForChatWoot } from '@basiqa/apps/chatwoot/consumers/basiqa/base';
import { populateSessionInfo } from '@basiqa/core/abc/manager.abc';
import { WhatsappSession } from '@basiqa/core/abc/session.abc';
import { BASIQAEvents } from '@basiqa/structures/enums.dto';
import { Queue } from 'bullmq';

import { QueueName } from '../consumers/QueueName';
import { QueueRegistry } from './QueueRegistry';
import { App } from '@basiqa/apps/app_sdk/dto/app.dto';
import { ChatWootAppConfig } from '@basiqa/apps/chatwoot/dto/config.dto';
import { ChatWootConfigDefaults } from '@basiqa/apps/chatwoot/di/DIContainer';

/**
 * Service for managing ChatWoot queues for BASIQA events
 * This service is used to avoid cycle dependency between ChatWoot module and SessionManager
 */
@Injectable()
export class ChatWootBASIQAQueueService {
  constructor(private readonly queueRegistry: QueueRegistry) {}

  /**
   * Get the specific queue for an event
   * @param event The event to get the queue for
   * @returns The queue for the event, or null if there is no specific queue
   */
  private getQueueForEvent(event: BASIQAEvents): Queue | null {
    switch (event) {
      case BASIQAEvents.MESSAGE_ANY:
        return this.queueRegistry.queue(QueueName.BASIQA_MESSAGE_ANY);
      case BASIQAEvents.MESSAGE_REACTION:
        return this.queueRegistry.queue(QueueName.BASIQA_MESSAGE_REACTION);
      case BASIQAEvents.MESSAGE_EDITED:
        return this.queueRegistry.queue(QueueName.BASIQA_MESSAGE_EDITED);
      case BASIQAEvents.MESSAGE_REVOKED:
        return this.queueRegistry.queue(QueueName.BASIQA_MESSAGE_REVOKED);
      case BASIQAEvents.MESSAGE_ACK:
        return this.queueRegistry.queue(QueueName.BASIQA_MESSAGE_ACK);
      case BASIQAEvents.SESSION_STATUS:
        return this.queueRegistry.queue(QueueName.BASIQA_SESSION_STATUS);
      case BASIQAEvents.CALL_RECEIVED:
        return this.queueRegistry.queue(QueueName.BASIQA_CALL_RECEIVED);
      case BASIQAEvents.CALL_ACCEPTED:
        return this.queueRegistry.queue(QueueName.BASIQA_CALL_ACCEPTED);
      case BASIQAEvents.CALL_REJECTED:
        return this.queueRegistry.queue(QueueName.BASIQA_CALL_REJECTED);
      default:
        return null;
    }
  }

  /**
   * Add a job to the queue for an event
   */
  private async addJobToQueue(
    event: BASIQAEvents,
    data: any,
    appId: string,
  ): Promise<void> {
    const queue = this.getQueueForEvent(event);
    if (queue) {
      await queue.add(data.event, { app: appId, event: data });
    }
  }

  /**
   * Configure ChatWoot event handling for a session
   */
  listenEvents(app: App<ChatWootAppConfig>, session: WhatsappSession): void {
    const config = ChatWootConfigDefaults(app.config);
    const events = ListenEventsForChatWoot(config);
    for (const event of events) {
      const obs$ = session.getEventObservable(event);
      obs$.subscribe(async (payload) => {
        const data = populateSessionInfo(event, session)(payload);
        await this.addJobToQueue(event, data, app.id);
      });
    }
  }
}
