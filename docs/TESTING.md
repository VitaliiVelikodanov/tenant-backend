# Testing Guide

## Automated Checks

Run the full validation suite:

```bash
npm run build
npm test
npm run test:e2e
```

## Focused Checks

Auth and profile:

```bash
npm test -- --runInBand tenant.guard.spec.ts
npm run test:e2e -- --runInBand auth.e2e-spec.ts
npm run test:e2e -- --runInBand profile.e2e-spec.ts
```

Webhooks:

```bash
npm run test:e2e -- --runInBand webhooks.e2e-spec.ts
```

Adapter boundary:

```bash
npm test -- --runInBand psp.provider.adapter.spec.ts gsp.provider.adapter.spec.ts provider-registry.service.spec.ts webhook-processor.service.spec.ts
```

## Manual Postman Checks

1. `GET /health`
2. `POST /auth/register`
3. `POST /auth/login`
4. `GET /profile/me` with `Authorization: Bearer <accessToken>`
5. `POST /webhooks/psp/stripe`
6. Send the same webhook twice and verify `duplicate: true` on the second response
