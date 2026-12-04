import {
  Body,
  Controller,
  Delete,
  Get,
  Put,
  UnprocessableEntityException,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { WhatsappSession } from '@basiqa/core/abc/session.abc';
import {
  SessionApiParam,
  WorkingSessionParam,
} from '@basiqa/nestjs/params/SessionApiParam';
import { BASIQAValidationPipe } from '@basiqa/nestjs/pipes/BASIQAValidationPipe';
import { Result } from '@basiqa/structures/base.dto';
import {
  MyProfile,
  ProfileNameRequest,
  ProfilePictureRequest,
  ProfileStatusRequest,
} from '@basiqa/structures/profile.dto';
import { PoliciesGuard } from '@basiqa/core/auth/policies.guard';
import { CheckPolicies } from '@basiqa/core/auth/policies.decorator';
import { CanSession, FromParam } from '@basiqa/core/auth/policies';

import { Action } from '@basiqa/core/auth/casl.types';

@ApiSecurity('api_key')
@Controller('api/:session/profile')
@ApiTags('🆔 Profile')
@UseGuards(PoliciesGuard)
export class ProfileController {
  constructor(private manager: SessionManager) {}

  @Get('')
  @SessionApiParam
  @CheckPolicies(CanSession(Action.Read, FromParam('session')))
  @ApiOperation({ summary: 'Get my profile' })
  async getMyProfile(
    @WorkingSessionParam session: WhatsappSession,
  ): Promise<MyProfile> {
    const me = session.getSessionMeInfo();
    if (!me) {
      throw new UnprocessableEntityException('No profile found');
    }
    const picture = await session.getContactProfilePicture(me.id, false);
    return {
      id: me.id,
      name: me.pushName,
      picture: picture || null,
    };
  }

  @Put('/name')
  @SessionApiParam
  @CheckPolicies(CanSession(Action.Send, FromParam('session')))
  @UsePipes(new BASIQAValidationPipe())
  @ApiOperation({ summary: 'Set my profile name' })
  async setProfileName(
    @WorkingSessionParam session: WhatsappSession,
    @Body() request: ProfileNameRequest,
  ): Promise<Result> {
    const success = await session.setProfileName(request.name);
    return { success: success ?? true };
  }

  @Put('/status')
  @SessionApiParam
  @CheckPolicies(CanSession(Action.Send, FromParam('session')))
  @UsePipes(new BASIQAValidationPipe())
  @ApiOperation({ summary: 'Set profile status (About)' })
  async setProfileStatus(
    @WorkingSessionParam session: WhatsappSession,
    @Body() request: ProfileStatusRequest,
  ): Promise<Result> {
    const success = await session.setProfileStatus(request.status);
    return { success: success ?? true };
  }

  @Put('/picture')
  @SessionApiParam
  @CheckPolicies(CanSession(Action.Send, FromParam('session')))
  @ApiOperation({ summary: 'Set profile picture' })
  async setProfilePicture(
    @WorkingSessionParam session: WhatsappSession,
    @Body() request: ProfilePictureRequest,
  ): Promise<Result> {
    const success = await session.updateProfilePicture(request.file);
    return { success: success ?? true };
  }

  @Delete('/picture')
  @SessionApiParam
  @CheckPolicies(CanSession(Action.Send, FromParam('session')))
  @ApiOperation({ summary: 'Delete profile picture' })
  async deleteProfilePicture(
    @WorkingSessionParam session: WhatsappSession,
  ): Promise<Result> {
    const success = await session.updateProfilePicture(null);
    return { success: success || true };
  }
}
