import { Injectable } from '@nestjs/common';
import {
  NormalizedWebhookEvent,
  ProviderAdapter,
} from '../providers/provider-adapter.interface';

@Injectable()
export class GspProviderAdapter implements ProviderAdapter {
  readonly providerType = 'GSP' as const;

  normalize(payload: Record<string, unknown>): NormalizedWebhookEvent {
    return {
      externalEventId: String(payload.eventId),
      eventType: String(payload.type),
      payload,
    };
  }
}
