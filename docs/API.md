# API Reference

## Health

### `GET /health`

Returns service status and a timestamp.

Example response:

```json
{
  "status": "ok",
  "service": "tenant-backend",
  "timestamp": "2026-07-13T12:00:00.000Z"
}
```

## Auth

### `POST /auth/register`

Registers a user for a tenant.

Request body:

```json
{
  "brandId": "11111111-1111-1111-1111-111111111111",
  "email": "user@example.com",
  "password": "Password123!"
}
```

Response fields:

- `accessToken`
- `refreshToken`
- `tokenType` = `Bearer`
- `expiresIn`
- `user`

### `POST /auth/login`

Authenticates a user for a tenant.

Request body:

```json
{
  "brandId": "11111111-1111-1111-1111-111111111111",
  "email": "user@example.com",
  "password": "Password123!"
}
```

Response fields:

- `accessToken`
- `refreshToken`
- `tokenType` = `Bearer`
- `expiresIn`
- `user`

## Profile

### `GET /profile/me`

Returns the current authenticated user's profile.

Headers:

- `Authorization: Bearer <accessToken>`

## Webhooks

### `POST /webhooks/psp/:provider`

Routes PSP callbacks through a provider adapter.

Headers:

- `x-provider-signature`

Body requirements:

- `eventId`
- `type`

### `POST /webhooks/gsp/:provider`

Routes GSP callbacks through a provider adapter.

Headers:

- `x-provider-signature`

Body requirements:

- `eventId`
- `type`

## Error format

All structured errors follow the same shape:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": ["brandId must be a UUID"]
  },
  "requestId": "uuid",
  "timestamp": "2026-07-13T12:00:00.000Z",
  "path": "/auth/register"
}
```
