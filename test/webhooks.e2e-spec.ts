import { INestApplication } from '@nestjs/common';
import { PrismaService } from '../src/prisma/prisma.service';
import request from 'supertest';
import { App } from 'supertest/types';
import {
  bootstrapE2eApp,
  createUniqueEventId,
  DEFAULT_GSP_PROVIDER,
  DEFAULT_GSP_SIGNATURE,
  DEFAULT_PSP_PROVIDER,
  DEFAULT_PSP_SIGNATURE,
} from './support/e2e-test-helpers';

describe('Webhooks skeleton (e2e)', () => {
  let app: INestApplication<App>;
  let prismaService: PrismaService;

  beforeAll(async () => {
    app = await bootstrapE2eApp();
    prismaService = app.get(PrismaService);
  });

  afterAll(async () => {
    await app.close();
  });

  function sendPspWebhook(eventId: string) {
    return request(app.getHttpServer())
      .post(`/webhooks/psp/${DEFAULT_PSP_PROVIDER}`)
      .set('x-provider-signature', DEFAULT_PSP_SIGNATURE)
      .send({ eventId, type: 'payment.succeeded', amount: 100 });
  }

  function sendGspWebhook(eventId: string) {
    return request(app.getHttpServer())
      .post(`/webhooks/gsp/${DEFAULT_GSP_PROVIDER}`)
      .set('x-provider-signature', DEFAULT_GSP_SIGNATURE)
      .send({ eventId, type: 'invoice.settled', total: 250 });
  }

  it('accepts a valid PSP callback', async () => {
    const eventId = createUniqueEventId('accepted');

    await sendPspWebhook(eventId)
      .expect(201)
      .expect(
        ({
          body,
        }: {
          body: {
            accepted: boolean;
            providerType: string;
            provider: string;
            externalEventId: string;
            duplicate: boolean;
          };
        }) => {
          expect(body.accepted).toBe(true);
          expect(body.providerType).toBe('PSP');
          expect(body.provider).toBe('stripe');
          expect(body.externalEventId).toBe(eventId);
          expect(body.duplicate).toBe(false);
        },
      );
  });

  it('is idempotent for duplicate callbacks and persists one raw event', async () => {
    const eventId = createUniqueEventId('duplicate');

    const firstResponse = await sendPspWebhook(eventId).expect(201);

    const secondResponse = await sendPspWebhook(eventId).expect(201);

    expect(firstResponse.body.duplicate).toBe(false);
    expect(secondResponse.body.duplicate).toBe(true);

    const rawEvents = await prismaService.rawEvent.findMany({
      where: {
        providerType: 'PSP',
        provider: 'stripe',
        externalEventId: eventId,
      },
    });
    expect(rawEvents).toHaveLength(1);

    const idempotencyScope = 'webhook:psp:stripe';
    const idempotencyKeys = await prismaService.idempotencyKey.findMany({
      where: {
        brandId: '11111111-1111-1111-1111-111111111111',
        scope: idempotencyScope,
        key: eventId,
      },
    });

    expect(idempotencyKeys).toHaveLength(1);
    expect(idempotencyKeys[0]?.status).toBe('COMPLETED');
    expect(idempotencyKeys[0]?.rawEventId).toBe(rawEvents[0]?.id);
  });

  it('isolates idempotency by provider and brand mapping', async () => {
    const pspEventId = createUniqueEventId('psp-isolation');
    const gspEventId = createUniqueEventId('gsp-isolation');

    const pspResponse = await sendPspWebhook(pspEventId).expect(201);
    const gspResponse = await sendGspWebhook(gspEventId).expect(201);

    expect(pspResponse.body.brandId).toBe(
      '11111111-1111-1111-1111-111111111111',
    );
    expect(gspResponse.body.brandId).toBe(
      '22222222-2222-2222-2222-222222222222',
    );

    const pspIdempotency = await prismaService.idempotencyKey.findMany({
      where: {
        brandId: '11111111-1111-1111-1111-111111111111',
        scope: 'webhook:psp:stripe',
        key: pspEventId,
      },
    });

    const gspIdempotency = await prismaService.idempotencyKey.findMany({
      where: {
        brandId: '22222222-2222-2222-2222-222222222222',
        scope: 'webhook:gsp:acmegsp',
        key: gspEventId,
      },
    });

    expect(pspIdempotency).toHaveLength(1);
    expect(gspIdempotency).toHaveLength(1);
  });

  it('returns structured 4xx for invalid signature', async () => {
    await request(app.getHttpServer())
      .post(`/webhooks/psp/${DEFAULT_PSP_PROVIDER}`)
      .send({ eventId: 'evt_1002', type: 'payment.failed' })
      .expect(401)
      .expect(
        ({
          body,
        }: {
          body: { success: boolean; error: { code: string }; path: string };
        }) => {
          expect(body.success).toBe(false);
          expect(body.error.code).toBe('UNAUTHORIZED');
          expect(body.path).toBe('/webhooks/psp/stripe');
        },
      );
  });

  it('returns structured 4xx for invalid payload', async () => {
    await request(app.getHttpServer())
      .post(`/webhooks/gsp/${DEFAULT_GSP_PROVIDER}`)
      .set('x-provider-signature', DEFAULT_GSP_SIGNATURE)
      .send({ eventId: 'evt_2001' })
      .expect(400)
      .expect(
        ({ body }: { body: { success: boolean; error: { code: string } } }) => {
          expect(body.success).toBe(false);
          expect(body.error.code).toBe('BAD_REQUEST');
        },
      );
  });

  it('returns a validation error for unknown providers', async () => {
    await request(app.getHttpServer())
      .post('/webhooks/psp/unknown-provider')
      .set('x-provider-signature', DEFAULT_PSP_SIGNATURE)
      .send({ eventId: 'evt_3001', type: 'payment.succeeded' })
      .expect(400)
      .expect(
        ({ body }: { body: { success: boolean; error: { code: string } } }) => {
          expect(body.success).toBe(false);
          expect(body.error.code).toBe('BAD_REQUEST');
        },
      );
  });

  it('returns a validation error code when required fields are missing', async () => {
    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'missing-brand@example.com', password: 'Password123!' })
      .expect(400)
      .expect(
        ({
          body,
        }: {
          body: {
            success: boolean;
            error: { code: string };
            requestId: string;
          };
        }) => {
          expect(body.success).toBe(false);
          expect(body.error.code).toBe('VALIDATION_ERROR');
          expect(typeof body.requestId).toBe('string');
        },
      );
  });
});
