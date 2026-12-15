import app from './app.js';
import connectDB from './config/db.js';
import { assertEnv } from './config/env.js';

let initialized = false;

/**
 * Handler compartido por las funciones serverless de Vercel.
 * Inicializa entorno y conexión una sola vez por instancia.
 */
export default async function handler(req, res) {
  try {
    if (!initialized) {
      assertEnv();
      await connectDB();
      initialized = true;
    }
  } catch (error) {
    console.error('[serverless init]', error.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'Servicio temporalmente no disponible',
        code: 'SERVICE_UNAVAILABLE',
      })
    );
    return;
  }

  return app(req, res);
}
