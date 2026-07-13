import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Response } from 'express';
import { Observable } from 'rxjs';
import { REQUEST_ID_HEADER } from '../constants/app.constants';
import { RequestWithContext } from '../types/request-context.type';

@Injectable()
export class CorrelationIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<RequestWithContext>();
    const response = http.getResponse<Response>();
    const requestId = request.requestId ?? randomUUID();

    request.requestId = requestId;
    request.requestContext = {
      ...(request.requestContext ?? {}),
      requestId,
      ...(request.user ? { user: request.user } : {}),
    };

    response.setHeader(REQUEST_ID_HEADER, requestId);

    return next.handle();
  }
}
