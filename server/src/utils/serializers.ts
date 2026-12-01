import type { UserDocument } from '../models/User';
export function publicUser(user: UserDocument & { _id: unknown }): { id: string; name: string; email: string; role: 'user' | 'admin' } {
  return { id: String(user._id), name: user.name, email: user.email, role: user.role as 'user' | 'admin' };
}

