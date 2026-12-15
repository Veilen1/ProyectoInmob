import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { v2 as cloudinary } from 'cloudinary';
import app from '../app.js';
import { createUser, startTestDb, tokenFor } from './helpers.js';

let db;
let users;

before(async () => {
  db = await startTestDb();
});

after(async () => {
  await db.stop();
});

beforeEach(async () => {
  await db.clear();
  delete process.env.CLOUDINARY_CLOUD_NAME;
  delete process.env.CLOUDINARY_API_KEY;
  delete process.env.CLOUDINARY_API_SECRET;

  const [agente, invitado] = await Promise.all([
    createUser({ username: 'agente_upload', email: 'upload@atelier.test', role: 'inmobiliario' }),
    createUser({ username: 'invitado_upload', email: 'invitado_upload@atelier.test', role: 'invitado' }),
  ]);
  users = { agente, invitado };
});

const authHeader = (user) => ({ Authorization: `Bearer ${tokenFor(user)}` });

test('GET /api/uploads/status informa si Cloudinary está configurado', async () => {
  const res = await request(app).get('/api/uploads/status');
  assert.equal(res.status, 200);
  assert.equal(res.body.configured, false);
  assert.equal(res.body.provider, 'cloudinary');
  assert.equal(res.body.maxBytes, 8 * 1024 * 1024);
  assert.deepEqual(res.body.allowedFormats, ['jpg', 'jpeg', 'png', 'webp']);

  process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
  process.env.CLOUDINARY_API_KEY = '123456789';
  process.env.CLOUDINARY_API_SECRET = 'super-secreto';

  const configured = await request(app).get('/api/uploads/status');
  assert.equal(configured.body.configured, true);
  assert.equal(JSON.stringify(configured.body).includes('super-secreto'), false);
});

test('POST /api/uploads/signature exige autenticación y rol habilitado', async () => {
  const noAuth = await request(app).post('/api/uploads/signature');
  assert.equal(noAuth.status, 401);

  const guest = await request(app).post('/api/uploads/signature').set(authHeader(users.invitado));
  assert.equal(guest.status, 403);

  const agentWithoutConfig = await request(app)
    .post('/api/uploads/signature')
    .set(authHeader(users.agente));
  assert.equal(agentWithoutConfig.status, 503);
  assert.equal(agentWithoutConfig.body.code, 'UPLOAD_NOT_CONFIGURED');
});

test('POST /api/uploads/signature devuelve una firma válida sin exponer el secreto', async () => {
  process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
  process.env.CLOUDINARY_API_KEY = '123456789';
  process.env.CLOUDINARY_API_SECRET = 'super-secreto';

  const res = await request(app)
    .post('/api/uploads/signature')
    .set(authHeader(users.agente));

  assert.equal(res.status, 200);
  assert.equal(res.body.provider, 'cloudinary');
  assert.equal(res.body.cloudName, 'demo-cloud');
  assert.equal(res.body.apiKey, '123456789');
  assert.equal(typeof res.body.timestamp, 'number');
  assert.equal(res.body.folder, 'atelier-inmobiliario/propiedades');
  assert.equal(JSON.stringify(res.body).includes('super-secreto'), false);

  const expected = cloudinary.utils.api_sign_request(
    { folder: res.body.folder, timestamp: res.body.timestamp },
    'super-secreto'
  );
  assert.equal(res.body.signature, expected);
});
