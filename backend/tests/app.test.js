import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app, { createApp } from '../app.js';

test('GET / y GET /api devuelven información básica', async () => {
  const root = await request(app).get('/');
  assert.equal(root.status, 200);
  assert.match(root.body.message, /Atelier Inmobiliario/);

  const api = await request(app).get('/api');
  assert.equal(api.status, 200);
  assert.ok(api.body.endpoints.includes('/api/properties'));
});

test('ruta inexistente devuelve 404 JSON consistente', async () => {
  const res = await request(app).get('/api/no-existe');
  assert.equal(res.status, 404);
  assert.equal(res.body.code, 'NOT_FOUND');
  assert.match(res.body.error, /Ruta no encontrada/);
});

test('JSON mal formado devuelve 400 y payload enorme devuelve 413', async () => {
  const malformed = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send('{"email": "roto"');
  assert.equal(malformed.status, 400);
  assert.match(malformed.body.error, /JSON/i);

  const huge = await request(app)
    .post('/api/auth/login')
    .send({ email: 'a@b.com', password: 'x'.repeat(120 * 1024) });
  assert.equal(huge.status, 413);
  assert.equal(huge.body.code, 'PAYLOAD_TOO_LARGE');
});

test('CORS permite orígenes de la allowlist y omite otros', async () => {
  const allowed = await request(app)
    .get('/api/health')
    .set('Origin', 'http://localhost:5173');
  assert.equal(allowed.headers['access-control-allow-origin'], 'http://localhost:5173');

  const blocked = await request(app)
    .get('/api/health')
    .set('Origin', 'https://sitio-malicioso.example');
  assert.equal(blocked.headers['access-control-allow-origin'], undefined);
});

test('rate limit de auth responde 429 tras demasiados intentos fallidos', async () => {
  const limitedApp = createApp({ authRateLimitMax: 2, globalRateLimitMax: 1000 });

  const attempt = () =>
    request(limitedApp).post('/api/auth/login').send({ email: 'no-es-email', password: '' });

  const first = await attempt();
  const second = await attempt();
  const third = await attempt();

  assert.equal(first.status, 400);
  assert.equal(second.status, 400);
  assert.equal(third.status, 429);
  assert.equal(third.body.code, 'RATE_LIMITED');
  assert.match(third.body.error, /Demasiados intentos/);
});

test('headers de seguridad básicos están presentes', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.headers['x-powered-by'], undefined);
  assert.ok(res.headers['x-content-type-options']);
});
