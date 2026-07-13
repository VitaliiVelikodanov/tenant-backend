import { GspProviderAdapter } from './gsp.provider.adapter';

describe('GspProviderAdapter', () => {
  it('normalizes payload without mutating the input', () => {
    const adapter = new GspProviderAdapter();
    const payload = Object.freeze({
      eventId: 'evt_456',
      type: 'invoice.settled',
      total: 250,
    }) as Record<string, unknown>;

    const normalized = adapter.normalize(payload);

    expect(normalized).toEqual({
      externalEventId: 'evt_456',
      eventType: 'invoice.settled',
      payload,
    });
    expect(payload).toEqual({
      eventId: 'evt_456',
      type: 'invoice.settled',
      total: 250,
    });
  });
});
