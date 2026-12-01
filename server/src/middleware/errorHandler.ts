import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/AppError';

export const notFound: RequestHandler = (_req, res) =>
  res.status(404).json({ error: { message: 'Route not found' } });
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError)
    return res
      .status(400)
      .json({ error: { message: 'Validation failed', details: error.flatten() } });
  if (error instanceof AppError)
    return res.status(error.statusCode).json({ error: { message: error.message } });
  if (typeof error === 'object' && error && 'code' in error && error.code === 11000)
    return res.status(409).json({ error: { message: 'Email is already registered' } });
  console.error(error);
  return res.status(500).json({ error: { message: 'Internal server error' } });
};
