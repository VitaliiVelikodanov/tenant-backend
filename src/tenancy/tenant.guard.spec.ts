import {
  Controller,
  Get,
  INestApplication,
  MiddlewareConsumer,
  Module,
  NestModule,
  Req,
  UseGuards,
} from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { configureApp } from '../app.setup';
import { TenantGuard } from '../common/guards/tenant.guard';
import { CorrelationIdInterceptor } from '../common/interceptors/correlation-id.interceptor';
import { RequestLoggingInterceptor } from '../common/interceptors/request-logging.interceptor';
import { CorrelationIdMiddleware } from '../common/middleware/correlation-id.middleware';
import { ErrorCode } from '../common/errors/error-codes';
import type { RequestWithContext } from '../common/types/request-context.type';
import { TenancyModule } from './tenancy.module';

@Controller()
class TenantProtectedTestController {
  @UseGuards(TenantGuard)
  @Get('tenant-protected')
  getTenantProtected(@Req() requestContext: RequestWithContext) {
    return {
      requestId: requestContext.requestContext?.requestId,
      brandId: requestContext.requestContext?.brandId,
    };
  }
}

@Module({
  imports: [TenancyModule],
  controllers: [TenantProtectedTestController],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: CorrelationIdInterceptor,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: RequestLoggingInterceptor,
    },
  ],
})
class TenantGuardTestModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}

describe('TenantGuard', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [TenantGuardTestModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('rejects requests without tenant context', () => {
    return request(app.getHttpServer())
      .get('/tenant-protected')
      .expect(400)
      .expect(
        ({
          body,
        }: {
          body: { error: { code: ErrorCode }; requestId: string };
        }) => {
          expect(body.error.code).toBe(ErrorCode.BAD_REQUEST);
          expect(typeof body.requestId).toBe('string');
        },
      );
  });

  it('hydrates request context for protected requests', () => {
    return request(app.getHttpServer())
      .get('/tenant-protected')
      .set('x-brand-id', 'brand-alpha')
      .expect(200)
      .expect(
        ({
          body,
          headers,
        }: {
          body: { requestId: string; brandId: string };
          headers: Record<string, string>;
        }) => {
          expect(body.brandId).toBe('brand-alpha');
          expect(body.requestId).toBe(headers['x-request-id']);
        },
      );
  });
});
