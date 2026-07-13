import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { TenantContextService } from '../../tenancy/tenant-context.service';
import { RequestWithContext } from '../types/request-context.type';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly tenantContextService: TenantContextService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithContext>();
    this.tenantContextService.requireTenantContext(request);
    return true;
  }
}
