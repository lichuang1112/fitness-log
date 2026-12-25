import type { RequestHandler } from 'express';
import type { ZodTypeAny } from 'zod';

/**
 * Parses `req.body` with the schema and replaces it with the parsed value, so controllers work
 * with trusted data. Failures go to the error middleware as ZodError → `VALIDATION_ERROR`.
 */
export function validateBody(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      next(result.error);
      return;
    }
    req.body = result.data;
    next();
  };
}

/**
 * Same for the query string. Express 4 exposes `req.query` as a getter, so the parsed object is
 * installed with `defineProperty` instead of a plain assignment.
 */
export function validateQuery(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.query ?? {});
    if (!result.success) {
      next(result.error);
      return;
    }
    Object.defineProperty(req, 'query', {
      value: result.data,
      writable: true,
      configurable: true,
      enumerable: true,
    });
    next();
  };
}

/** Route params (`:id`) become numbers here, so controllers never parse strings. */
export function validateParams(schema: ZodTypeAny): RequestHandler {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params ?? {});
    if (!result.success) {
      next(result.error);
      return;
    }
    req.params = result.data as typeof req.params;
    next();
  };
}
