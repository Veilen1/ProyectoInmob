import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import User from '../models/User.js';
import { createUser, startTestDb, tokenFor } from './helpers.js';

let db;

before(async () => {
  db = await startTestDb();
});

after(async () => {
  await db.stop();
});

beforeEach(async () => {
  await db.clear();
});

test('registro público fuerza rol invitado aunque envíen admin', async () => {
  const res = await request(app).post('/api/auth/register').send({
    username: '  nueva_persona ',
    email: ' Nueva@Ejemplo.com ',
    password: 'Password123',
    role: 'admin',
  });

  assert.equal(res.status, 201);
  assert.equal(res.body.user.role, 'invitado');
  assert.equal(res.body.user.email, 'nueva@ejemplo.com');
  assert.equal(res.body.user.username, 'nueva_persona');
  assert.equal(res.body.user.password, undefined);

  const stored = await User.findOne({ email: 'nueva@ejemplo.com' }).select('+password');
  assert.equal(stored.role, 'invitado');
  assert.notEqual(stored.password, 'Password123');
  assert.ok(stored.password.startsWith('$2'));
});

test('registro rechaza email y usuario duplicados con 400', async () => {
  await createUser({ username: 'existente', email: 'existente@atelier.test' });

  const duplicateEmail = await request(app).post('/api/auth/register').send({
    username: 'otro_usuario',
    email: 'existente@atelier.test',
    password: 'Password123',
  });
  assert.equal(duplicateEmail.status, 400);
  assert.equal(duplicateEmail.body.code, 'VALIDATION_ERROR');
  assert.match(duplicateEmail.body.error, /email/i);

  const duplicateUsername = await request(app).post('/api/auth/register').send({
    username: 'existente',
    email: 'otro@atelier.test',
    password: 'Password123',
  });
  assert.equal(duplicateUsername.status, 400);
  assert.match(duplicateUsername.body.error, /usuario/i);
});

test('registro devuelve detalles de validación ante datos inválidos', async () => {
  const res = await request(app).post('/api/auth/register').send({
    username: 'ab',
    email: 'no-es-email',
    password: '123',
  });
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'VALIDATION_ERROR');
  const paths = res.body.details.map((detail) => detail.path);
  assert.ok(paths.includes('username'));
  assert.ok(paths.includes('email'));
  assert.ok(paths.includes('password'));
});

test('login correcto emite JWT y no filtra el hash de contraseña', async () => {
  const user = await createUser({
    username: 'login_ok',
    email: 'login@atelier.test',
    password: 'Password123',
    role: 'inmobiliario',
  });

  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: ' LOGIN@atelier.test ', password: 'Password123' });

  assert.equal(res.status, 200);
  assert.ok(res.body.token);
  assert.equal(res.body.user.id, String(user._id));
  assert.equal(res.body.user.role, 'inmobiliario');
  assert.equal(res.body.user.password, undefined);

  const decoded = jwt.verify(res.body.token, process.env.JWT_SECRET);
  assert.equal(decoded.id, String(user._id));
  assert.equal(decoded.role, 'inmobiliario');
});

test('login con credenciales incorrectas devuelve 401 genérico', async () => {
  await createUser({ email: 'creds@atelier.test', password: 'Password123' });

  const wrongPassword = await request(app)
    .post('/api/auth/login')
    .send({ email: 'creds@atelier.test', password: 'OtraPassword123' });
  const unknownEmail = await request(app)
    .post('/api/auth/login')
    .send({ email: 'nadie@atelier.test', password: 'Password123' });

  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.equal(wrongPassword.body.error, unknownEmail.body.error);
  assert.equal(wrongPassword.body.error, 'Email o contraseña incorrectos');
});

test('GET /api/auth/me valida token, existencia y rol actualizado', async () => {
  const user = await createUser({ email: 'me@atelier.test', role: 'invitado' });
  const token = tokenFor(user);

  const noToken = await request(app).get('/api/auth/me');
  assert.equal(noToken.status, 401);
  assert.equal(noToken.body.code, 'UNAUTHORIZED');

  const badToken = await request(app)
    .get('/api/auth/me')
    .set('Authorization', 'Bearer token-invalido');
  assert.equal(badToken.status, 401);

  const expired = tokenFor(user, { expiresIn: -10 });
  const expiredRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${expired}`);
  assert.equal(expiredRes.status, 401);

  const ok = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.user.email, 'me@atelier.test');
  assert.equal(ok.body.user.role, 'invitado');
  assert.equal(ok.body.user.password, undefined);

  // El rol se recarga desde la base: un cambio se refleja con el mismo token.
  await User.findByIdAndUpdate(user._id, { role: 'admin' });
  const refreshed = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.equal(refreshed.body.user.role, 'admin');

  await User.findByIdAndDelete(user._id);
  const deleted = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
  assert.equal(deleted.status, 401);
  assert.equal(deleted.body.error, 'La cuenta ya no existe');
});

test('PATCH /api/auth/me actualiza perfil y cambia contraseña', async () => {
  const user = await createUser({
    username: 'perfil_original',
    email: 'perfil@atelier.test',
    password: 'Password123',
    role: 'invitado',
  });
  const other = await createUser({
    username: 'usuario_tomado',
    email: 'tomado@atelier.test',
    password: 'Password123',
  });
  const token = tokenFor(user);

  const updated = await request(app)
    .patch('/api/auth/me')
    .set('Authorization', `Bearer ${token}`)
    .send({ username: 'perfil_nuevo', phone: '+54 9 11 4444 0000', bio: 'Busco mi primer hogar' });

  assert.equal(updated.status, 200);
  assert.equal(updated.body.user.username, 'perfil_nuevo');
  assert.equal(updated.body.user.phone, '+54 9 11 4444 0000');
  assert.equal(updated.body.user.bio, 'Busco mi primer hogar');

  const taken = await request(app)
    .patch('/api/auth/me')
    .set('Authorization', `Bearer ${token}`)
    .send({ username: other.username });
  assert.equal(taken.status, 400);
  assert.match(taken.body.error, /usuario/i);

  const missingCurrent = await request(app)
    .patch('/api/auth/me')
    .set('Authorization', `Bearer ${token}`)
    .send({ newPassword: 'NuevaPassword123' });
  assert.equal(missingCurrent.status, 400);

  const wrongCurrent = await request(app)
    .patch('/api/auth/me')
    .set('Authorization', `Bearer ${token}`)
    .send({ currentPassword: 'Incorrecta123', newPassword: 'NuevaPassword123' });
  assert.equal(wrongCurrent.status, 400);
  assert.equal(wrongCurrent.body.details[0].path, 'currentPassword');

  const changed = await request(app)
    .patch('/api/auth/me')
    .set('Authorization', `Bearer ${token}`)
    .send({ currentPassword: 'Password123', newPassword: 'NuevaPassword123' });
  assert.equal(changed.status, 200);

  const oldLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: 'Password123' });
  assert.equal(oldLogin.status, 401);

  const newLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: user.email, password: 'NuevaPassword123' });
  assert.equal(newLogin.status, 200);
});

test('PATCH /api/auth/me requiere autenticación', async () => {
  const res = await request(app).patch('/api/auth/me').send({ bio: 'x' });
  assert.equal(res.status, 401);
});

test('logout responde 200', async () => {
  const res = await request(app).post('/api/auth/logout');
  assert.equal(res.status, 200);
  assert.match(res.body.message, /cerrada/i);
});
