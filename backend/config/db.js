import mongoose from 'mongoose';
import { env } from './env.js';

let connectionPromise = null;

/**
 * Conexión cacheada: segura para serverless (reutiliza la conexión
 * entre invocaciones) y para el servidor tradicional.
 */
export const connectDB = async (uri = process.env.MONGO_URI) => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;

  if (!uri) {
    throw new Error('MONGO_URI no está definido en las variables de entorno.');
  }

  if (!connectionPromise) {
    mongoose.set('strictQuery', true);
    connectionPromise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 10,
      })
      .then((conn) => {
        if (!env.isTest) {
          console.log(`MongoDB conectado: ${conn.connection.host}`);
        }
        return conn.connection;
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
};

export const disconnectDB = async () => {
  connectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
};

export const getDbStatus = () =>
  mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';

export default connectDB;
