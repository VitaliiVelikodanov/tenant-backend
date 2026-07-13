import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ErrorCode } from '../errors/error-codes';
import { buildErrorResponse } from '../errors/error-response.factory';
import { RequestWithContext } from '../types/request-context.type';
import { Response } from 'express';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<RequestWithContext>();

    const requestId =
      request.requestContext?.requestId ?? request.requestId ?? randomUUID();
    const path = request.originalUrl ?? request.url;
    const method = request.method;
    const brandId = request.requestContext?.brandId ?? request.brandId;

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const errorPayload = exception.getResponse();
      const normalizedPayload =
        typeof errorPayload === 'string'
          ? errorPayload
          : (errorPayload as Record<string, unknown>);
      const mapped = this.mapHttpError(status, normalizedPayload);

      this.logger.warn({
        message: 'HTTP exception',
        statusCode: status,
        code: mapped.code,
        requestId,
        brandId,
        method,
        path,
        service: 'tenant-backend',
        module: GlobalExceptionFilter.name,
      });

      response.status(status).json(
        buildErrorResponse({
          code: mapped.code,
          message: mapped.message,
          details: mapped.details,
          path,
          requestId,
        }),
      );
      return;
    }

    this.logger.error({
      message: 'Unhandled exception',
      requestId,
      brandId,
      method,
      path,
      errorName: exception instanceof Error ? exception.name : 'UnknownError',
      service: 'tenant-backend',
      module: GlobalExceptionFilter.name,
    });

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json(
      buildErrorResponse({
        code: ErrorCode.INTERNAL_SERVER_ERROR,
        message: 'Internal server error',
        path,
        requestId,
      }),
    );
  }

  private mapHttpError(
    status: HttpStatus,
    payload: string | Record<string, unknown>,
  ): { code: ErrorCode; message: string; details?: unknown } {
    const message = this.extractMessage(payload);
    const details = this.extractDetails(payload);
    const validationError = this.isValidationErrorPayload(payload);

    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return {
          code: validationError
            ? ErrorCode.VALIDATION_ERROR
            : ErrorCode.BAD_REQUEST,
          message,
          details,
        };
      case HttpStatus.UNAUTHORIZED:
        return { code: ErrorCode.UNAUTHORIZED, message };
      case HttpStatus.FORBIDDEN:
        return { code: ErrorCode.FORBIDDEN, message };
      case HttpStatus.NOT_FOUND:
        return { code: ErrorCode.NOT_FOUND, message };
      case HttpStatus.CONFLICT:
        return { code: ErrorCode.CONFLICT, message };
      default:
        return { code: ErrorCode.INTERNAL_SERVER_ERROR, message };
    }
  }

  private extractMessage(payload: string | Record<string, unknown>): string {
    if (typeof payload === 'string') {
      return payload;
    }

    const message = payload.message;
    if (Array.isArray(message)) {
      return 'Validation failed';
    }
    if (typeof message === 'string') {
      return message;
    }

    return 'Request failed';
  }

  private extractDetails(payload: string | Record<string, unknown>): unknown {
    if (typeof payload === 'string') {
      return undefined;
    }
    return payload.message;
  }

  private isValidationErrorPayload(
    payload: string | Record<string, unknown>,
  ): boolean {
    if (typeof payload === 'string') {
      return false;
    }

    return Array.isArray(payload.message);
  }
}
