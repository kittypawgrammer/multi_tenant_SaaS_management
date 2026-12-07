import type { ErrorRequestHandler } from 'express';
import { AppError } from '../utils/AppError.js';

// Errors raised by express.json(), keyed by err.type.
const BODY_ERRORS: Record<string, [number, string, string]> = {
  'entity.parse.failed': [400, 'INVALID_JSON', 'Request body is not valid JSON'],
  'entity.too.large': [413, 'PAYLOAD_TOO_LARGE', 'Request body is too large'],
};

interface HttpError {
  type?: string;
  status?: number;
  expose?: boolean;
}

function toAppError(err: unknown): AppError | null {
  if (err instanceof AppError) return err;

  const { type, status, expose } = (err ?? {}) as HttpError;
  const bodyError = type ? BODY_ERRORS[type] : undefined;
  if (bodyError) return new AppError(...bodyError);
  if (expose && status && status >= 400 && status < 500) {
    return new AppError(status, 'BAD_REQUEST', 'Bad request');
  }
  return null;
}

// Express identifies error handlers by their four arguments.
export const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  const known = toAppError(err);
  // Log only the error itself: request bodies and headers can hold secrets.
  if (!known) console.error(err);

  const { statusCode, code, message } =
    known ?? new AppError(500, 'INTERNAL_ERROR', 'Something went wrong');

  res.status(statusCode).json({ error: { code, message } });
};
