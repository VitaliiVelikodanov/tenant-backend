import { PspProviderAdapter } from './psp.provider.adapter';

describe('PspProviderAdapter', () => {
  it('normalizes payload without mutating the input', () => {
    const adapter = new PspProviderAdapter();
    const payload = Object.freeze({
      eventId: 'evt_123',
      type: 'payment.succeeded',
      amount: 100,
    }) as Record<string, unknown>;

    const normalized = adapter.normalize(payload);

    expect(normalized).toEqual({
      externalEventId: 'evt_123',
      eventType: 'payment.succeeded',
      payload,
    });
    expect(payload).toEqual({
      eventId: 'evt_123',
      type: 'payment.succeeded',
      amount: 100,
    });
  });
});
