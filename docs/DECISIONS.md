# Decisions

## Milestone 10 documentation decisions

### 1. Keep `brandId` in the request body for auth

This is an intentional MVP simplification. The assignment focuses on tenant isolation, webhook idempotency, and callback processing, not tenant onboarding UX.

### 2. Use provider-to-brand mapping for webhooks

Webhook requests resolve tenant context on the server side from the provider route mapping.

### 3. Use provider event ID as the idempotency key

This gives stable duplicate detection and keeps the implementation small.

### 4. Keep webhook adapters normalization-only

Adapters should only normalize provider payloads. Persistence and idempotency stay in the service layer.

### 5. Use structured errors everywhere

Responses should include `success`, `error.code`, `error.message`, `requestId`, `timestamp`, and `path`.

### 6. Preserve tenant-scoped data model

All tenant data remains scoped by `brandId` to prevent cross-tenant access.

### 7. Refresh exchange endpoint is not included yet

The app currently issues refresh tokens, but the refresh-token exchange route is not part of the implemented milestones yet.
