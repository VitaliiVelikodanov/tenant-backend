import { ProviderType } from '../../tenancy/brand-resolver.service';

export interface NormalizedWebhookEvent {
  externalEventId: string;
  eventType: string;
  payload: Record<string, unknown>;
}

export interface ProviderAdapter {
  readonly providerType: ProviderType;
  normalize(payload: Record<string, unknown>): NormalizedWebhookEvent;
}
