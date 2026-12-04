import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ChatIdApiParam } from '@basiqa/nestjs/params/ChatIdApiParam';
import {
  SessionApiParam,
  WorkingSessionParam,
} from '@basiqa/nestjs/params/SessionApiParam';

import { SessionManager } from '../core/abc/manager.abc';
import { WhatsappSession } from '../core/abc/session.abc';
import { BASIQAPresenceStatus } from '../structures/enums.dto';
import {
  BASIQAChatPresences,
  BASIQASessionPresence,
} from '../structures/presence.dto';
import { PoliciesGuard } from '@basiqa/core/auth/policies.guard';
import { CheckPolicies } from '@basiqa/core/auth/policies.decorator';
import { CanSession, FromParam } from '@basiqa/core/auth/policies';

import { Action } from '@basiqa/core/auth/casl.types';

@ApiSecurity('api_key')
@Controller('api/:session/presence')
@ApiTags('✅ Presence')
@UseGuards(PoliciesGuard)
export class PresenceController {
  constructor(private manager: SessionManager) {}

  @Post('')
  @SessionApiParam
  @CheckPolicies(CanSession(Action.Send, FromParam('session')))
  @ApiOperation({ summary: 'Set session presence' })
  setPresence(
    @WorkingSessionParam session: WhatsappSession,
    @Body() request: BASIQASessionPresence,
  ) {
    // Validate request
    const presencesWithoutChatId = [
      BASIQAPresenceStatus.ONLINE,
      BASIQAPresenceStatus.OFFLINE,
    ];
    const requiresNoChatId = presencesWithoutChatId.includes(request.presence);
    const requiresChatId = !requiresNoChatId;

    if (requiresNoChatId && request.chatId) {
      const msg = {
        detail: `'${request.presence}' presence works on the global scope and doesn't require 'chatId' field.`,
      };
      throw new BadRequestException(msg);
    } else if (requiresChatId && !request.chatId) {
      const msg = {
        detail: `'${request.presence}' presence requires 'chatId' field.`,
      };
      throw new BadRequestException(msg);
    }

    return session.setPresence(request.presence, request.chatId);
  }

  @Get('')
  @SessionApiParam
  @CheckPolicies(CanSession(Action.Read, FromParam('session')))
  @ApiOperation({ summary: 'Get all subscribed presence information.' })
  getPresenceAll(
    @WorkingSessionParam session: WhatsappSession,
  ): Promise<BASIQAChatPresences[]> {
    return session.getPresences();
  }

  @Get(':chatId')
  @SessionApiParam
  @ChatIdApiParam
  @CheckPolicies(CanSession(Action.Read, FromParam('session')))
  @ApiOperation({
    summary:
      "Get the presence for the chat id. If it hasn't been subscribed - it also subscribes to it.",
  })
  getPresence(
    @WorkingSessionParam session: WhatsappSession,
    @Param('chatId') chatId: string,
  ): Promise<BASIQAChatPresences> {
    return session.getPresence(chatId);
  }

  @Post(':chatId/subscribe')
  @SessionApiParam
  @ChatIdApiParam
  @CheckPolicies(CanSession(Action.Send, FromParam('session')))
  @ApiOperation({
    summary: 'Subscribe to presence events for the chat.',
  })
  subscribe(
    @WorkingSessionParam session: WhatsappSession,
    @Param('chatId') chatId: string,
  ): Promise<void> {
    return session.subscribePresence(chatId);
  }
}
