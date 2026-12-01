import mongoose from 'mongoose';
import { env } from './env';

export async function connectDatabase(uri = env.MONGO_URI): Promise<void> {
  let attempts = 0;
  while (attempts < 5) {
    try {
      await mongoose.connect(uri);
      return;
    } catch (error) {
      attempts += 1;
      if (attempts === 5) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempts * 1000));
    }
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
