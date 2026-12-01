import { app } from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';

async function start(): Promise<void> {
  await connectDatabase();
  app.listen(env.SERVER_PORT, () => console.log(`Server listening on ${env.SERVER_PORT}`));
}
start().catch((error) => {
  console.error('Failed to start server', error);
  process.exit(1);
});
