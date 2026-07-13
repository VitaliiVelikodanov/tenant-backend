import { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { App } from 'supertest/types';
import {
  bootstrapE2eApp,
  createUniqueEmail,
  DEFAULT_PASSWORD,
} from './support/e2e-test-helpers';

describe('Auth flow (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    app = await bootstrapE2eApp();
  });

  afterAll(async () => {
    await app.close();
  });

  it('registers and logs in a user within the same brand', async () => {
    const brandId = randomUUID();
    const email = createUniqueEmail('user');
    const password = DEFAULT_PASSWORD;

    const registerResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ brandId, email, password })
      .expect(201);

    expect(typeof registerResponse.body.accessToken).toBe('string');
    expect(typeof registerResponse.body.refreshToken).toBe('string');
    expect(registerResponse.body.tokenType).toBe('Bearer');
    expect(registerResponse.body.user.brandId).toBe(brandId);
    expect(registerResponse.body.user.email).toBe(email.toLowerCase());

    const loginResponse = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ brandId, email, password })
      .expect(201);

    expect(typeof loginResponse.body.accessToken).toBe('string');
    expect(typeof loginResponse.body.refreshToken).toBe('string');
    expect(loginResponse.body.tokenType).toBe('Bearer');
    expect(loginResponse.body.user.brandId).toBe(brandId);
    expect(loginResponse.body.user.email).toBe(email.toLowerCase());
  });

  it('rejects duplicate registration for the same brand and email', async () => {
    const brandId = randomUUID();
    const email = createUniqueEmail('duplicate');
    const password = DEFAULT_PASSWORD;

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ brandId, email, password })
      .expect(201);

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ brandId, email, password })
      .expect(409);
  });

  it('allows the same email in a different brand', async () => {
    const email = createUniqueEmail('cross-brand');
    const password = DEFAULT_PASSWORD;
    const firstBrandId = randomUUID();
    const secondBrandId = randomUUID();

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ brandId: firstBrandId, email, password })
      .expect(201);

    const secondResponse = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ brandId: secondBrandId, email, password })
      .expect(201);

    expect(secondResponse.body.user.brandId).toBe(secondBrandId);
    expect(secondResponse.body.user.email).toBe(email.toLowerCase());
  });

  it('rejects a login attempt with an invalid password', async () => {
    const brandId = randomUUID();
    const email = createUniqueEmail('invalid-password');

    await request(app.getHttpServer())
      .post('/auth/register')
      .send({ brandId, email, password: DEFAULT_PASSWORD })
      .expect(201);

    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ brandId, email, password: 'WrongPassword123!' })
      .expect(401);
  });
});
