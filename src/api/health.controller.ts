import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { HealthCheck } from '@nestjs/terminus';

import { BASIQAHealthCheckService } from '../core/abc/BASIQAHealthCheckService';
import { PoliciesGuard } from '@basiqa/core/auth/policies.guard';
import { CheckPolicies } from '@basiqa/core/auth/policies.decorator';
import { CanServer } from '@basiqa/core/auth/policies';

import { Action } from '@basiqa/core/auth/casl.types';

@ApiSecurity('api_key')
@Controller('health')
@ApiTags('🔍 Observability')
@UseGuards(PoliciesGuard)
@CheckPolicies(CanServer(Action.Manage))
export class HealthController {
  constructor(private basiqaHealth: BASIQAHealthCheckService) {}

  @Get()
  @HealthCheck()
  @ApiOperation({
    summary: 'Check the health of the server',
    description:
      "Perform all health checks and return the server's health status.",
  })
  async check() {
    return this.basiqaHealth.check();
  }
}
