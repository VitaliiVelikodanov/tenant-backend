import { BadRequestException, Injectable } from '@nestjs/common';

export type ProviderType = 'PSP' | 'GSP';

@Injectable()
export class BrandResolverService {
  private readonly providerBrandMap: Record<string, string> = {
    'PSP:stripe': '11111111-1111-1111-1111-111111111111',
    'GSP:acmegsp': '22222222-2222-2222-2222-222222222222',
  };

  resolveBrandId(providerType: ProviderType, provider: string): string {
    const normalizedProvider = provider.trim().toLowerCase();
    const key = `${providerType}:${normalizedProvider}`;
    const brandId = this.providerBrandMap[key];

    if (!brandId) {
      throw new BadRequestException('Provider is not mapped to a brand');
    }

    return brandId;
  }
}
