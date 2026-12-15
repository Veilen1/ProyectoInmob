import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { connectDB, disconnectDB } from '../config/db.js';

export const startTestDb = async () => {
  const mongo = await MongoMemoryServer.create();
  await connectDB(mongo.getUri('atelier_test'));
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));

  return {
    clear: async () => {
      for (const collection of Object.values(mongoose.connection.collections)) {
        await collection.deleteMany({});
      }
    },
    stop: async () => {
      await disconnectDB();
      await mongo.stop();
    },
  };
};

export const createUser = async (overrides = {}) => {
  const defaults = {
    username: 'tester',
    email: 'tester@atelier.test',
    password: 'Password123',
    role: 'invitado',
    phone: '+54 9 11 5555 0199',
    bio: '',
  };
  return User.create({ ...defaults, ...overrides });
};

export const tokenFor = (user, options = {}) =>
  jwt.sign({ id: String(user._id), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1h',
    ...options,
  });

export const validProperty = (overrides = {}) => ({
  title: 'Departamento de prueba en Palermo',
  description:
    'Una descripción suficientemente larga para pasar la validación del backend sin problemas.',
  operation: 'venta',
  propertyType: 'departamento',
  currency: 'USD',
  price: 150000,
  expenses: 0,
  bedrooms: 2,
  bathrooms: 1,
  parking: 1,
  area: 60,
  location: 'Palermo, CABA',
  address: 'Calle Falsa 123',
  whatsapp: '+54 9 11 5555 0101',
  amenities: ['balcon'],
  featured: false,
  images: ['https://example.com/foto.jpg'],
  ...overrides,
});
