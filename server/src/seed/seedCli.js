import { env } from '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

async function runSeed() {
  const reset = process.argv.includes('--reset');
  await connectDB(env.mongoUri);
  await seedDatabase({ reset: true });
  console.log(`[OpsPulse] Seed completed${reset ? ' (reset)' : ''}.`);
  await disconnectDB();
}

runSeed().catch(async (err) => {
  console.error('[OpsPulse] Seed failed:', err);
  await disconnectDB();
  process.exit(1);
});
