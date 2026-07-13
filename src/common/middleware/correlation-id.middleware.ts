import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NextFunction, Response } from 'express';
import { REQUEST_ID_HEADER } from '../constants/app.constants';
import { RequestWithContext } from '../types/request-context.type';

@Injectable()
export class CorrelationIdMiddleware implements NestMiddleware {
  use(
    request: RequestWithContext,
    response: Response,
    next: NextFunction,
  ): void {
    const incomingRequestId = request.header(REQUEST_ID_HEADER);
    const requestId =
      typeof incomingRequestId === 'string' &&
      incomingRequestId.trim().length > 0
        ? incomingRequestId.trim()
        : randomUUID();

    request.requestId = requestId;
    request.requestContext = {
      ...(request.requestContext ?? {}),
      requestId,
    };

    response.setHeader(REQUEST_ID_HEADER, requestId);
    next();
  }
}
