import { Module } from '@nestjs/common';
import { TenantGuard } from '../common/guards/tenant.guard';
import { BrandResolverService } from './brand-resolver.service';
import { TenantContextService } from './tenant-context.service';

@Module({
  providers: [TenantContextService, TenantGuard, BrandResolverService],
  exports: [TenantContextService, TenantGuard, BrandResolverService],
})
export class TenancyModule {}
