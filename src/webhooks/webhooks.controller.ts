import { Body, Controller, Headers, Param, Post } from '@nestjs/common';
import { Req } from '@nestjs/common';
import { WebhookRouteParamsDto } from './dto/webhook-route-params.dto';
import { WebhooksService } from './webhooks.service';
import type { RequestWithContext } from '../common/types/request-context.type';

@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post('psp/:provider')
  ingestPspWebhook(
    @Param() params: WebhookRouteParamsDto,
    @Body() payload: unknown,
    @Headers('x-provider-signature') signature?: string,
    @Req() request?: RequestWithContext,
  ) {
    return this.webhooksService.ingestWebhook({
      providerType: 'PSP',
      provider: params.provider,
      payload,
      signature,
      headers: request?.headers as Record<string, unknown>,
      correlationId: request?.requestContext?.requestId ?? request?.requestId,
    });
  }

  @Post('gsp/:provider')
  ingestGspWebhook(
    @Param() params: WebhookRouteParamsDto,
    @Body() payload: unknown,
    @Headers('x-provider-signature') signature?: string,
    @Req() request?: RequestWithContext,
  ) {
    return this.webhooksService.ingestWebhook({
      providerType: 'GSP',
      provider: params.provider,
      payload,
      signature,
      headers: request?.headers as Record<string, unknown>,
      correlationId: request?.requestContext?.requestId ?? request?.requestId,
    });
  }
}
