import mongoose from 'mongoose';
import app from './app.js';
import connectDB from './config/db.js';
import { assertEnv, env } from './config/env.js';

const start = async () => {
  try {
    assertEnv();
    await connectDB();

    const server = app.listen(env.port, () => {
      console.log(`API escuchando en http://localhost:${env.port} (${env.nodeEnv})`);
    });

    const shutdown = async (signal) => {
      console.log(`\n${signal} recibido. Cerrando servidor...`);
      server.close(async () => {
        await mongoose.disconnect();
        process.exit(0);
      });
      setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('No se pudo iniciar la API:', error.message);
    process.exit(1);
  }
};

start();
