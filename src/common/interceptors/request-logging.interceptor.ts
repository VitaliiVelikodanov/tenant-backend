import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, finalize } from 'rxjs';
import { RequestWithContext } from '../types/request-context.type';

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithContext>();
    const response = http.getResponse<{ statusCode: number }>();
    const startedAt = Date.now();
    const path = request.originalUrl ?? request.url;
    const brandId = request.requestContext?.brandId ?? request.user?.brandId;

    this.logger.log({
      message: 'Request started',
      requestId: request.requestId,
      brandId,
      method: request.method,
      path,
    });

    return next.handle().pipe(
      finalize(() => {
        this.logger.log({
          message: 'Request completed',
          requestId: request.requestId,
          brandId: request.requestContext?.brandId ?? request.user?.brandId,
          method: request.method,
          path,
          statusCode: response.statusCode,
          latencyMs: Date.now() - startedAt,
        });
      }),
    );
  }
}
