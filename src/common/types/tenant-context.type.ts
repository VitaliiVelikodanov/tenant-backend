export interface TenantContext {
  brandId: string;
}

export interface AuthenticatedUserContext extends TenantContext {
  userId: string;
  sessionId?: string;
}
