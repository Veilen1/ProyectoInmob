import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import Property from '../models/Property.js';
import User from '../models/User.js';
import { seedDatabase } from '../services/seedService.js';
import { startTestDb } from './helpers.js';

let db;

before(async () => {
  db = await startTestDb();
});

after(async () => {
  await db.stop();
});

test('seedDatabase es idempotente y crea usuarios y propiedades demo utilizables', async () => {
  const first = await seedDatabase({ logger: null });
  assert.equal(first.propertiesCount, 12);
  assert.equal(first.users.length, 4);

  const usersAfterFirst = await User.countDocuments();
  const propertiesAfterFirst = await Property.countDocuments();
  assert.equal(usersAfterFirst, 4);
  assert.equal(propertiesAfterFirst, 12);

  const second = await seedDatabase({ logger: null });
  assert.equal(second.propertiesCount, 12);
  assert.equal(second.deletedProperties, 12);
  assert.equal(await User.countDocuments(), 4);
  assert.equal(await Property.countDocuments(), 12);

  // Las contraseñas demo funcionan y el rol se respeta.
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'sofia@atelier.test', password: 'Agente1234!' });
  assert.equal(login.status, 200);
  assert.equal(login.body.user.role, 'inmobiliario');

  const list = await request(app).get('/api/properties').query({ limit: 50 });
  assert.equal(list.status, 200);
  assert.equal(list.body.total, 12);
  assert.equal(list.body.items.some((item) => item.featured), true);
  assert.equal(list.body.items.some((item) => item.operation === 'alquiler'), true);
  assert.equal(list.body.items.every((item) => item.user.email === undefined), true);
});
