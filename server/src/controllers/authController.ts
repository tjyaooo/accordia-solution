import type { RequestHandler, Response } from 'express';
import { env } from '../config/env';
import * as authService from '../services/authService';
import { publicUser } from '../utils/serializers';

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: env.NODE_ENV === 'production',
  maxAge: 24 * 60 * 60 * 1000,
  path: '/',
};
function respondWithSession(
  res: Response,
  user: Awaited<ReturnType<typeof authService.login>>,
): void {
  res
    .cookie('token', authService.createToken(user), cookieOptions)
    .status(200)
    .json({ data: { user: publicUser(user) } });
}
export const register: RequestHandler = async (req, res, next) => {
  try {
    respondWithSession(res, await authService.register(req.body));
  } catch (error) {
    next(error);
  }
};
export const login: RequestHandler = async (req, res, next) => {
  try {
    respondWithSession(res, await authService.login(req.body.email, req.body.password));
  } catch (error) {
    next(error);
  }
};
export const logout: RequestHandler = (_req, res) => {
  res
    .clearCookie('token', {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/',
    })
    .status(204)
    .send();
};
export const me: RequestHandler = (req, res) =>
  res.json({
    data: {
      user: {
        id: String(req.auth!.userId),
        name: req.auth!.name,
        email: req.auth!.email,
        role: req.auth!.role,
      },
    },
  });
