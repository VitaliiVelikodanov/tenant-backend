import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import { App } from 'supertest/types';
import { configureApp } from '../../src/app.setup';
import { AppModule } from '../../src/app.module';

export const DEFAULT_PASSWORD = 'Password123!';
export const DEFAULT_PSP_PROVIDER = 'stripe';
export const DEFAULT_GSP_PROVIDER = 'acmegsp';
export const DEFAULT_PSP_SIGNATURE = 'sig_12345678';
export const DEFAULT_GSP_SIGNATURE = 'sig_abcdef12';

export function createUniqueEmail(prefix: string): string {
  return `${prefix}-${randomUUID()}@example.com`;
}

export function createUniqueEventId(prefix: string): string {
  return `evt_${prefix}_${randomUUID()}`;
}

export async function bootstrapE2eApp(): Promise<INestApplication<App>> {
  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication();
  configureApp(app);
  await app.init();

  return app;
}
