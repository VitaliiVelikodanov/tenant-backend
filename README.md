# Tenant Backend

Multi-tenant NestJS backend for authentication, tenant isolation, and provider-agnostic webhook ingestion.

## Overview

Implemented capabilities:

- Health check with request correlation IDs
- Tenant-aware registration and login
- `GET /profile/me` for the authenticated user
- Webhook callback skeleton for PSP and GSP providers
- Raw webhook persistence and idempotency
- Structured error responses and correlation-aware logging

## Documentation

- [Project docs](docs/README.md)
- [API reference](docs/API.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Testing guide](docs/TESTING.md)
- [Decisions](docs/DECISIONS.md)

## Setup

```bash
npm install
docker-compose up -d
npm run db:generate
npm run db:migrate
```

## Run

```bash
npm run start:dev
```

## Test

```bash
npm test
npm run test:e2e
```

## Environment

- App port: `APP_PORT` in [.env](.env)
- Database: PostgreSQL on port `3005`

## Known limitation

The refresh-token exchange endpoint is not implemented yet. Login and register return a refresh token, but exchange/rotation is still outside the current milestone scope.
