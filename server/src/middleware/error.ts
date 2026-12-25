import 'dotenv/config';
import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { config } from '../config.js';
import { AppError, type ErrorCode, type FieldError } from '../errors.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function errorType(error: unknown): string | undefined {
  return isRecord(error) && typeof error.type === 'string' ? error.type : undefined;
}

function isJsonParseError(error: unknown): boolean {
  return error instanceof SyntaxError && isRecord(error) && 'body' in error;
}

export function toFieldErrors(error: ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.length > 0 ? issue.path.join('.') : 'body',
    message: issue.message,
  }));
}

function send(
  res: Parameters<ErrorRequestHandler>[2],
  status: number,
  code: ErrorCode,
  message: string,
  details?: FieldError[],
): void {
  res.status(status).json({
    error: {
      code,
      message,
      ...(details && details.length > 0 ? { details } : {}),
    },
  });
}

/** Anything that falls through the router lands here: JSON 404, never HTML. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(AppError.notFound(`Route ${req.method} ${req.path} not found`));
};

/** The single exit point for failures: one JSON shape, no stack traces. */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    send(res, error.status, error.code, error.message, error.details);
    return;
  }

  if (error instanceof ZodError) {
    send(res, 400, 'VALIDATION_ERROR', 'Invalid input', toFieldErrors(error));
    return;
  }

  if (isJsonParseError(error)) {
    send(res, 400, 'VALIDATION_ERROR', 'Malformed JSON body', [
      { field: 'body', message: 'must be valid JSON' },
    ]);
    return;
  }

  if (errorType(error) === 'entity.too.large') {
    send(res, 413, 'VALIDATION_ERROR', 'Request body too large');
    return;
  }

  if (!config.isProduction) {
    console.error('[error]', error);
  }
  send(res, 500, 'INTERNAL', 'Internal server error');
};
