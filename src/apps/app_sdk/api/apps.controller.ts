import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Inject,
  NotFoundException,
  Param,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { AppName } from '@basiqa/apps/app_sdk/apps/apps';
import { UniqueAppResolver } from '@basiqa/apps/app_sdk/services/UniqueAppResolver';
import {
  AppsService,
  IAppsService,
} from '@basiqa/apps/app_sdk/services/IAppsService';
import { SessionManager } from '@basiqa/core/abc/manager.abc';
import { CheckPolicies } from '@basiqa/core/auth/policies.decorator';
import { PoliciesGuard } from '@basiqa/core/auth/policies.guard';
import {
  CanServer,
  CanSession,
  FromBody,
  FromParam,
  FromQuery,
} from '@basiqa/core/auth/policies';
import { Action, session as SessionName } from '@basiqa/core/auth/casl.types';
import { BASIQAValidationPipe } from '@basiqa/nestjs/pipes/BASIQAValidationPipe';

import { GetApp } from '../apps/registry';
import { App } from '../dto/app.dto';
import { ListAppsQuery } from '../dto/query.dto';

@ApiSecurity('api_key')
@Controller('api/apps')
@ApiTags('🧩 Apps')
@UseGuards(PoliciesGuard)
export class AppsController {
  constructor(
    @Inject(AppsService)
    private appsService: IAppsService,
    private manager: SessionManager,
    private resolver: UniqueAppResolver,
  ) {}

  @Get('/')
  @ApiOperation({ summary: 'List all apps for a session' })
  @CheckPolicies(CanSession(Action.App, FromQuery('session')))
  @UsePipes(new BASIQAValidationPipe())
  async list(
    @Query(new BASIQAValidationPipe()) query: ListAppsQuery,
  ): Promise<App[]> {
    return this.appsService.list(this.manager, query.session);
  }

  @Post('/')
  @ApiOperation({ summary: 'Create a new app' })
  @CheckPolicies(CanSession(Action.App, FromBody('session')))
  @UsePipes(new BASIQAValidationPipe())
  async create(@Body() app: App): Promise<App> {
    const result = await this.appsService.create(this.manager, app);
    const isRunning = this.manager.isRunning(app.session);
    if (
      isRunning &&
      app.enabled &&
      GetApp(app.app)?.definition.restartOnChange
    ) {
      await this.manager.restart(app.session);
    }
    return result;
  }

  @Get('/:id')
  @ApiOperation({ summary: 'Get app by ID' })
  @CheckPolicies(CanServer(Action.Retrieve))
  @UsePipes(new BASIQAValidationPipe())
  async get(@Param('id') id: string, @Req() req: any): Promise<App> {
    const app = await this.appsService.get(this.manager, id);
    if (!app) {
      throw new NotFoundException(`App '${id}' not found`);
    }
    if (!req.ability?.can(Action.App, new SessionName(app.session))) {
      throw new ForbiddenException();
    }
    return app;
  }

  @Put('/:id')
  @ApiOperation({ summary: 'Update an existing app' })
  @CheckPolicies(CanServer(Action.Retrieve))
  @UsePipes(new BASIQAValidationPipe())
  async update(
    @Param('id') id: string,
    @Body() app: App,
    @Req() req: any,
  ): Promise<App> {
    const existing = await this.appsService.get(this.manager, id);
    if (existing) {
      if (!req.ability?.can(Action.App, new SessionName(existing.session))) {
        throw new ForbiddenException();
      }
    } else {
      if (!req.ability?.can(Action.App, new SessionName(app.session))) {
        throw new ForbiddenException();
      }
    }

    if (!app.id) {
      app.id = id;
    } else if (app.id !== id) {
      throw new NotFoundException(
        `App ID in path (${id}) does not match ID in body (${app.id})`,
      );
    }

    const result = await this.appsService.upsert(this.manager, app);
    const isRunning = this.manager.isRunning(result.session);
    if (isRunning && GetApp(result.app)?.definition.restartOnChange) {
      await this.manager.restart(result.session);
    }
    return result;
  }

  @Delete('/:id')
  @ApiOperation({ summary: 'Delete an app' })
  @CheckPolicies(CanServer(Action.Retrieve))
  @UsePipes(new BASIQAValidationPipe())
  async delete(@Param('id') id: string, @Req() req: any): Promise<void> {
    const existing = await this.appsService.get(this.manager, id);
    if (!existing) {
      throw new NotFoundException(`App '${id}' not found`);
    }
    if (!req.ability?.can(Action.App, new SessionName(existing.session))) {
      throw new ForbiddenException();
    }
    const app = await this.appsService.delete(this.manager, id);
    const isRunning = this.manager.isRunning(app.session);
    if (isRunning && GetApp(app.app)?.definition.restartOnChange) {
      await this.manager.restart(app.session);
    }
  }

  @Post('/:id/purge')
  @ApiOperation({
    summary: 'Purge app storage by app ID',
    description:
      "Delete the app's stored data (database rows, caches) while keeping the app configured.",
  })
  @CheckPolicies(CanServer(Action.Retrieve))
  @UsePipes(new BASIQAValidationPipe())
  async purge(@Param('id') id: string, @Req() req: any): Promise<App> {
    const existing = await this.appsService.get(this.manager, id);
    if (!existing) {
      throw new NotFoundException(`App '${id}' not found`);
    }
    if (!req.ability?.can(Action.App, new SessionName(existing.session))) {
      throw new ForbiddenException();
    }
    return await this.appsService.purge(this.manager, id);
  }

  @Post('/:app/:session/purge')
  @ApiOperation({
    summary: 'Purge app storage by app name and session',
    description:
      "Delete the unique app's stored data for the session. The app must be enabled.",
  })
  @ApiParam({ name: 'app', enum: AppName })
  @CheckPolicies(CanSession(Action.App, FromParam('session')))
  @UsePipes(new BASIQAValidationPipe())
  async purgeUniqueApp(
    @Param('app') appName: string,
    @Param('session') session: string,
  ): Promise<App> {
    const app = await this.resolver.getEnabledApp(session, appName);
    return await this.appsService.purge(this.manager, app.id);
  }
}
