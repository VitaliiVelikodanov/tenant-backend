import { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import {
  bootstrapE2eApp,
  createUniqueEmail,
  DEFAULT_PASSWORD,
} from './support/e2e-test-helpers';

describe('Profile flow (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await bootstrapE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('returns the authenticated user profile', async () => {
    const brandId = randomUUID();
    const email = createUniqueEmail('profile');
    const password = DEFAULT_PASSWORD;

    const registerResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ brandId, email, password })
      .expect(201);

    const accessToken = registerResponse.body.accessToken as string;

    await request(app.getHttpServer())
      .get('/profile/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200)
      .expect(({ body }: { body: { brandId: string; email: string } }) => {
        expect(body.brandId).toBe(brandId);
        expect(body.email).toBe(email.toLowerCase());
      });
  });

  it('rejects unauthenticated profile requests', () => {
    return request(app.getHttpServer()).get('/profile/me').expect(401);
  });

  it('rejects malformed access tokens', () => {
    return request(app.getHttpServer())
      .get('/profile/me')
      .set('Authorization', 'Bearer not-a-jwt')
      .expect(401);
  });

  it('rejects tampered access tokens', async () => {
    const brandId = randomUUID();
    const email = createUniqueEmail('tampered-token');

    const registerResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ brandId, email, password: DEFAULT_PASSWORD })
      .expect(201);

    const accessToken = registerResponse.body.accessToken as string;
    const tamperedToken = `${accessToken.slice(0, -1)}$`;

    await request(app.getHttpServer())
      .get('/profile/me')
      .set('Authorization', `Bearer ${tamperedToken}`)
      .expect(401);
  });
});
