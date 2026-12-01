import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { User } from '../models/User';
import { AppError } from '../utils/AppError';

type AuthUser = {
  _id: unknown;
  name: string;
  email: string;
  role: 'user' | 'admin';
  passwordHash?: string;
};
export async function register(input: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthUser> {
  const passwordHash = await bcrypt.hash(input.password, 12);
  return User.create({
    name: input.name,
    email: input.email.toLowerCase(),
    passwordHash,
    role: 'user',
  }) as unknown as AuthUser;
}
export async function login(email: string, password: string): Promise<AuthUser> {
  const user = (await User.findOne({ email: email.toLowerCase() }).select(
    '+passwordHash',
  )) as unknown as AuthUser | null;
  if (!user?.passwordHash || !(await bcrypt.compare(password, user.passwordHash)))
    throw new AppError(401, 'Invalid email or password');
  return user;
}
export function createToken(user: AuthUser): string {
  return jwt.sign({ role: user.role, name: user.name, email: user.email }, env.JWT_SECRET, {
    subject: String(user._id),
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}
