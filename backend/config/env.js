import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const parseOrigins = (value) =>
  String(value || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

const toPositiveInt = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: toPositiveInt(process.env.PORT, 3000),
  corsOrigins: parseOrigins(
    process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173'
  ),
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  authRateLimitMax: toPositiveInt(process.env.AUTH_RATE_LIMIT_MAX, 10),
  globalRateLimitMax: toPositiveInt(process.env.GLOBAL_RATE_LIMIT_MAX, 300),
  cloudinaryFolder: process.env.CLOUDINARY_FOLDER || 'atelier-inmobiliario/propiedades',
  uploadMaxBytes: 8 * 1024 * 1024,
  uploadAllowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
};

const REQUIRED = ['MONGO_URI', 'JWT_SECRET'];

/**
 * Falla rápido si falta configuración crítica.
 * Se llama al arrancar el server o la función serverless.
 */
export const assertEnv = () => {
  const missing = REQUIRED.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Faltan variables de entorno obligatorias: ${missing.join(', ')}. Revisá .env.example.`
    );
  }

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres.');
  }
};
