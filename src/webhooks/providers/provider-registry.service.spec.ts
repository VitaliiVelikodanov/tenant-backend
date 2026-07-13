import { GspProviderAdapter } from '../gsp/gsp.provider.adapter';
import { PspProviderAdapter } from '../psp/psp.provider.adapter';
import { ProviderRegistryService } from './provider-registry.service';

describe('ProviderRegistryService', () => {
  it('returns the PSP adapter for PSP provider type', () => {
    const pspAdapter = new PspProviderAdapter();
    const gspAdapter = new GspProviderAdapter();
    const registry = new ProviderRegistryService(pspAdapter, gspAdapter);

    expect(registry.getAdapter('PSP')).toBe(pspAdapter);
  });

  it('returns the GSP adapter for GSP provider type', () => {
    const pspAdapter = new PspProviderAdapter();
    const gspAdapter = new GspProviderAdapter();
    const registry = new ProviderRegistryService(pspAdapter, gspAdapter);

    expect(registry.getAdapter('GSP')).toBe(gspAdapter);
  });
});
