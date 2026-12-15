/**
 * Arranca la API con una base MongoDB en memoria (mongodb-memory-server)
 * y datos demo. Útil para desarrollo local y para E2E sin depender de Atlas.
 *
 * Uso: npm run dev:demo
 */
process.env.JWT_SECRET ||= 'dev-demo-jwt-secret-atelier-inmobiliario-2026';
process.env.NODE_ENV ||= 'development';

const quiet = process.env.NODE_ENV === 'test';

const { MongoMemoryServer } = await import('mongodb-memory-server');
const { default: connectDB, disconnectDB } = await import('../config/db.js');
const { default: app } = await import('../app.js');
const { seedDatabase, DEMO_USERS } = await import('../services/seedService.js');

const mongo = await MongoMemoryServer.create();
const uri = mongo.getUri('atelier_inmobiliario');

await connectDB(uri);
await seedDatabase({ logger: quiet ? null : console });

const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => {
  if (!quiet) {
    console.log(`API demo (MongoDB en memoria) escuchando en http://localhost:${port}`);
    console.log('Cuentas demo:');
    for (const user of DEMO_USERS) {
      console.log(`- ${user.role.padEnd(12)} ${user.email} / ${user.password}`);
    }
  }
});

const shutdown = async () => {
  server.close(async () => {
    await disconnectDB();
    await mongo.stop();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
