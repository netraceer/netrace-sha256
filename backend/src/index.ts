import { createApp } from './app.js';
import { env } from './config/env.js';
import { syncDatabase } from './db/models.js';
import { connectToDatabase } from './db/sequelize.js';

async function start(): Promise<void> {
  await connectToDatabase();
  await syncDatabase();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`netrace API listening on http://localhost:${env.PORT}`);
  });
}

start().catch((err: unknown) => {
  console.error('Failed to start netrace API:', err);
  process.exit(1);
});
