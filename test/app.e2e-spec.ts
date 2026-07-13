import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { bootstrapE2eApp } from './support/e2e-test-helpers';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await bootstrapE2eApp();
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect(
        ({
          body,
          headers,
        }: {
          body: { status: string; service: string; timestamp: string };
          headers: Record<string, string>;
        }) => {
          expect(body.status).toBe('ok');
          expect(body.service).toBe('tenant-backend');
          expect(typeof body.timestamp).toBe('string');
          expect(typeof headers['x-request-id']).toBe('string');
        },
      );
  });

  it('echoes the incoming request id header', () => {
    return request(app.getHttpServer())
      .get('/health')
      .set('x-request-id', 'request-under-test')
      .expect(200)
      .expect(({ headers }: { headers: Record<string, string> }) => {
        expect(headers['x-request-id']).toBe('request-under-test');
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
