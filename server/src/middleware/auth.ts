import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

type TokenPayload = jwt.JwtPayload & { role?: 'user' | 'admin'; name?: string; email?: string };
export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = req.cookies?.token;
  if (!token) return next(new AppError(401, 'Authentication required'));
  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    if (
      !payload.sub ||
      !payload.role ||
      !payload.name ||
      !payload.email ||
      !Types.ObjectId.isValid(payload.sub)
    )
      throw new Error('Invalid token');
    req.auth = {
      userId: new Types.ObjectId(payload.sub),
      role: payload.role,
      name: payload.name,
      email: payload.email,
    };
    next();
  } catch {
    next(new AppError(401, 'Invalid or expired session'));
  }
};
export const requireRole =
  (...roles: Array<'user' | 'admin'>): RequestHandler =>
  (req, _res, next) => {
    if (!req.auth) return next(new AppError(401, 'Authentication required'));
    if (!roles.includes(req.auth.role)) return next(new AppError(403, 'Insufficient permissions'));
    next();
  };
