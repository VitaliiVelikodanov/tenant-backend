# Project Docs

This folder contains the living documentation for the implementation.

## Start Here

- [Architecture](ARCHITECTURE.md)
- [API reference](API.md)
- [Testing guide](TESTING.md)
- [Design decisions](DECISIONS.md)

## Implemented Features

- Health check endpoint
- Tenant-aware auth register/login
- Profile lookup for the authenticated user
- Webhook ingestion skeleton with provider routing
- Raw event persistence and idempotency handling
- Structured error responses and correlation-aware logging

## Quick Setup

```bash
npm install
docker-compose up -d
npm run db:generate
npm run db:migrate
```

## Quick Run

```bash
npm run start:dev
```

## Quick Test

```bash
npm test
npm run test:e2e
```

## Manual Checks

1. `GET /health`
2. `POST /auth/register`
3. `POST /auth/login`
4. `GET /profile/me` with `Authorization: Bearer <accessToken>`
5. `POST /webhooks/psp/stripe` and `POST /webhooks/gsp/acmegsp`
