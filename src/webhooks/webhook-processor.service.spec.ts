import { WebhookProcessorService } from './webhook-processor.service';

describe('WebhookProcessorService', () => {
  it('returns a normalized acknowledgment without side effects', () => {
    const processor = new WebhookProcessorService();

    const response = processor.process({
      providerType: 'PSP',
      provider: 'stripe',
      brandId: '11111111-1111-1111-1111-111111111111',
      event: {
        externalEventId: 'evt_789',
        eventType: 'payment.succeeded',
        payload: { eventId: 'evt_789', type: 'payment.succeeded' },
      },
    });

    expect(response).toEqual({
      accepted: true,
      providerType: 'PSP',
      provider: 'stripe',
      brandId: '11111111-1111-1111-1111-111111111111',
      externalEventId: 'evt_789',
      eventType: 'payment.succeeded',
    });
  });
});
