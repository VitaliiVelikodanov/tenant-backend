import { Injectable } from '@nestjs/common';
import { NormalizedWebhookEvent } from './providers/provider-adapter.interface';

@Injectable()
export class WebhookProcessorService {
  process(input: {
    providerType: 'PSP' | 'GSP';
    provider: string;
    brandId: string;
    event: NormalizedWebhookEvent;
  }): {
    accepted: true;
    providerType: 'PSP' | 'GSP';
    provider: string;
    brandId: string;
    externalEventId: string;
    eventType: string;
  } {
    return {
      accepted: true,
      providerType: input.providerType,
      provider: input.provider,
      brandId: input.brandId,
      externalEventId: input.event.externalEventId,
      eventType: input.event.eventType,
    };
  }
}
