import type { Types } from 'mongoose';
declare global {
  namespace Express {
    interface Request {
      auth?: { userId: Types.ObjectId; role: 'user' | 'admin'; name: string; email: string };
    }
  }
}
export {};
