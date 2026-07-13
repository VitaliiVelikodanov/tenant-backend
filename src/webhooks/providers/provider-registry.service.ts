import { Injectable } from '@nestjs/common';
import { ProviderType } from '../../tenancy/brand-resolver.service';
import { GspProviderAdapter } from '../gsp/gsp.provider.adapter';
import { PspProviderAdapter } from '../psp/psp.provider.adapter';
import { ProviderAdapter } from './provider-adapter.interface';

@Injectable()
export class ProviderRegistryService {
  constructor(
    private readonly pspProviderAdapter: PspProviderAdapter,
    private readonly gspProviderAdapter: GspProviderAdapter,
  ) {}

  getAdapter(providerType: ProviderType): ProviderAdapter {
    if (providerType === 'PSP') {
      return this.pspProviderAdapter;
    }

    return this.gspProviderAdapter;
  }
}
