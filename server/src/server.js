import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { seedIfEmpty } from './seed/seedData.js';

async function bootstrap() {
  await connectDB(env.mongoUri);
  console.log('[OpsPulse] Connected to MongoDB');

  if (env.autoSeed) {
    const seeded = await seedIfEmpty();
    if (seeded) {
      console.log('[OpsPulse] Database seeded with initial DevOps sample data');
    }
  }

  const app = createApp({
    clientOrigin: env.clientOrigin,
    enableLogging: env.nodeEnv !== 'test',
  });

  const server = app.listen(env.port, () => {
    console.log(`[OpsPulse] API listening on port ${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`[OpsPulse] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[OpsPulse] Fatal startup error:', err);
  process.exit(1);
});
