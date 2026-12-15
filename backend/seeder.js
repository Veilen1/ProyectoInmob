import connectDB, { disconnectDB } from './config/db.js';
import { assertEnv } from './config/env.js';
import { DEMO_USERS, seedDatabase } from './services/seedService.js';

const run = async () => {
  try {
    assertEnv();
    await connectDB();
    await seedDatabase();
    console.log('\nCuentas demo:');
    for (const user of DEMO_USERS) {
      console.log(`- ${user.role.padEnd(12)} ${user.email} / ${user.password}`);
    }
  } catch (error) {
    console.error('Error al ejecutar el seeder:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
};

run();
