import 'dotenv/config';
import { connectDB, disconnectDB } from '../config/db.js';
import { runSeed } from './seedData.js';

async function main() {
  await connectDB();
  await runSeed({ force: true });
  await disconnectDB();
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
