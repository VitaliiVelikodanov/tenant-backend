import { BadRequestException, Injectable } from '@nestjs/common';
import { BRAND_ID_HEADER } from '../common/constants/app.constants';
import { RequestWithContext } from '../common/types/request-context.type';
import { TenantContext } from '../common/types/tenant-context.type';

@Injectable()
export class TenantContextService {
  getTenantContext(request: RequestWithContext): TenantContext | undefined {
    const brandId = this.extractBrandId(request);

    if (!brandId) {
      return undefined;
    }

    request.brandId = brandId;

    if (request.requestId) {
      request.requestContext = {
        ...(request.requestContext ?? {}),
        requestId: request.requestId,
        brandId,
      };
    }

    return { brandId };
  }

  requireTenantContext(request: RequestWithContext): TenantContext {
    const tenantContext = this.getTenantContext(request);

    if (!tenantContext) {
      throw new BadRequestException('Tenant context is required');
    }

    return tenantContext;
  }

  private extractBrandId(request: RequestWithContext): string | undefined {
    const resolvedBrandId =
      request.user?.brandId ??
      request.requestContext?.user?.brandId ??
      request.requestContext?.brandId ??
      request.brandId ??
      this.normalizeHeaderValue(request.header(BRAND_ID_HEADER));

    return this.normalizeHeaderValue(resolvedBrandId);
  }

  private normalizeHeaderValue(value: unknown): string | undefined {
    if (typeof value !== 'string') {
      return undefined;
    }

    const normalized = value.trim();
    return normalized.length > 0 ? normalized : undefined;
  }
}
