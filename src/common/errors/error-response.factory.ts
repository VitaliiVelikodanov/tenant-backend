import { ErrorCode } from './error-codes';

export interface ErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
  };
  requestId?: string;
  timestamp: string;
  path: string;
}

interface ErrorResponseInput {
  code: ErrorCode;
  message: string;
  path: string;
  details?: unknown;
  requestId?: string;
}

export function buildErrorResponse(input: ErrorResponseInput): ErrorResponse {
  return {
    success: false,
    error: {
      code: input.code,
      message: input.message,
      ...(input.details !== undefined ? { details: input.details } : {}),
    },
    ...(input.requestId ? { requestId: input.requestId } : {}),
    timestamp: new Date().toISOString(),
    path: input.path,
  };
}
