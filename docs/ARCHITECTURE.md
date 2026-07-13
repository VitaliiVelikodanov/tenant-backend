# Architecture

## Modules

- `AppModule`: bootstrap, config, middleware, global interceptors
- `AuthModule`: register and login
- `ProfileModule`: authenticated user profile
- `WebhooksModule`: PSP and GSP callback entry points
- `TenancyModule`: tenant context and brand resolution
- `PrismaModule`: database access

## Request Flow

### Auth

1. Request enters middleware/interceptors.
2. Correlation ID is assigned.
3. Validation pipe checks DTOs.
4. Auth service creates or validates the user session.
5. Prisma persists the user/session records.
6. Structured response is returned.

### Webhooks

1. Callback reaches a PSP or GSP route.
2. Provider signature is validated.
3. Payload structure is validated.
4. Brand is resolved from trusted provider mapping.
5. Idempotency key is checked or inserted.
6. Raw event is persisted.
7. Response is stored on the idempotency row for duplicate acknowledgements.

## Tenant Isolation Rules

- All tenant data includes `brandId`.
- Repository queries always scope by tenant.
- JWT access tokens carry `brandId`.
- Webhooks resolve tenant on the server side.

## Adapter Boundary

Webhook adapters only normalize provider payloads.
Persistence, idempotency, and response shaping stay in the webhook service layer.
