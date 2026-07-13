import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ProviderType } from '../../tenancy/brand-resolver.service';

@Injectable()
export class SignatureValidatorService {
  validate(input: {
    providerType: ProviderType;
    provider: string;
    signature?: string;
  }): void {
    if (!input.signature || input.signature.trim().length < 8) {
      throw new UnauthorizedException('Invalid webhook signature');
    }
  }
}
