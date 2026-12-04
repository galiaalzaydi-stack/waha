import { Body, Controller, Post, UseGuards, UsePipes } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { Action } from '@basiqa/core/auth/casl.types';
import { CanSession } from '@basiqa/core/auth/policies';
import { CheckPolicies } from '@basiqa/core/auth/policies.decorator';
import { PoliciesGuard } from '@basiqa/core/auth/policies.guard';
import { ProxyService } from '@basiqa/core/proxy/proxy.service';
import { BASIQAValidationPipe } from '@basiqa/nestjs/pipes/BASIQAValidationPipe';
import {
  ProxyConnectRequest,
  ProxyConnectResult,
  ProxyExitIpRequest,
  ProxyExitIpResult,
  ProxyHttpRequest,
  ProxyHttpResult,
  ProxyInfo,
  ProxyRequest,
  ProxySource,
  ProxyWebSocketRequest,
  ProxyWebSocketResult,
} from '@basiqa/structures/proxy.dto';

@ApiSecurity('api_key')
@Controller('api/proxy')
@ApiTags('🌐 Proxy')
@UseGuards(PoliciesGuard)
@CheckPolicies(CanSession(Action.Setting))
export class ProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @Post('info')
  @ApiOperation({
    summary: 'Get the proxy URL',
    description: 'Shows the proxy URL, without credentials.',
  })
  @ApiOkResponse({ type: ProxyInfo })
  @UsePipes(new BASIQAValidationPipe())
  info(@Body() request: ProxyRequest): ProxyInfo {
    return this.proxyService.info(request.proxy, ProxySource.REQUEST);
  }

  @Post('probe/connect')
  @ApiOperation({
    summary: 'Check the proxy is reachable',
    description: 'Connects to the proxy server to confirm it is reachable.',
  })
  @ApiOkResponse({ type: ProxyConnectResult })
  @UsePipes(new BASIQAValidationPipe())
  connect(@Body() request: ProxyConnectRequest): Promise<ProxyConnectResult> {
    return this.proxyService.connect(request.proxy, request);
  }

  @Post('probe/http')
  @ApiOperation({
    summary: 'Check a website is reachable through the proxy',
    description:
      'Sends a request to a website through the proxy. ' +
      'Confirms the proxy accepts the credentials and reaches the internet.',
  })
  @ApiOkResponse({ type: ProxyHttpResult })
  @UsePipes(new BASIQAValidationPipe())
  http(@Body() request: ProxyHttpRequest): Promise<ProxyHttpResult> {
    return this.proxyService.http(request.proxy, request);
  }

  @Post('probe/exit-ip')
  @ApiOperation({
    summary: 'Check the exit IP of the proxy',
    description: 'Reads the IP address the internet sees behind the proxy.',
  })
  @ApiOkResponse({ type: ProxyExitIpResult })
  @UsePipes(new BASIQAValidationPipe())
  exitIp(@Body() request: ProxyExitIpRequest): Promise<ProxyExitIpResult> {
    return this.proxyService.exitIp(request.proxy, request);
  }

  @Post('probe/websocket')
  @ApiOperation({
    summary: 'Check the proxy keeps a WebSocket connection open',
    description:
      'Holds a WebSocket connection through the proxy for the duration, idle or with periodic messages. ' +
      'Catches proxies that drop long-lived connections.',
  })
  @ApiOkResponse({ type: ProxyWebSocketResult })
  @UsePipes(new BASIQAValidationPipe())
  websocket(
    @Body() request: ProxyWebSocketRequest,
  ): Promise<ProxyWebSocketResult> {
    return this.proxyService.websocket(request.proxy, request);
  }
}
