import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../app.js';
import Property from '../models/Property.js';
import { createUser, startTestDb, tokenFor, validProperty } from './helpers.js';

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
  const [agenteA, agenteB, admin, invitado] = await Promise.all([
    createUser({ username: 'agente_a', email: 'a@atelier.test', role: 'inmobiliario' }),
    createUser({ username: 'agente_b', email: 'b@atelier.test', role: 'inmobiliario' }),
    createUser({ username: 'admin_user', email: 'admin@atelier.test', role: 'admin' }),
    createUser({ username: 'invitado_user', email: 'invitado@atelier.test', role: 'invitado' }),
  ]);
  users = { agenteA, agenteB, admin, invitado };
});

const authHeader = (user) => ({ Authorization: `Bearer ${tokenFor(user)}` });

const createViaApi = async (user, overrides = {}) => {
  const res = await request(app)
    .post('/api/properties')
    .set(authHeader(user))
    .send(validProperty(overrides));
  assert.equal(res.status, 201, JSON.stringify(res.body));
  return res.body;
};

test('GET /api/properties es público, pagina y no filtra datos privados', async () => {
  await createViaApi(users.agenteA, { title: 'Primera propiedad de prueba' });
  await Property.create({
    ...validProperty({ title: 'Segunda propiedad de prueba', featured: true }),
    user: users.agenteB._id,
  });

  const res = await request(app).get('/api/properties');
  assert.equal(res.status, 200);
  assert.equal(res.body.total, 2);
  assert.equal(res.body.page, 1);
  assert.equal(res.body.limit, 12);
  assert.equal(res.body.totalPages, 1);
  assert.equal(res.body.items.length, 2);
  assert.equal(res.body.items[0].title, 'Segunda propiedad de prueba');

  for (const item of res.body.items) {
    assert.ok(item._id);
    assert.equal(item.user.email, undefined);
    assert.equal(item.user.password, undefined);
    assert.equal(typeof item.user.username, 'string');
    assert.equal(item.__v, undefined);
  }
});

test('filtros de búsqueda escapan regex y filtran por operación/tipo/moneda', async () => {
  await createViaApi(users.agenteA, {
    title: 'Casa (especial) .* en Palermo',
    location: 'Palermo, CABA',
    operation: 'venta',
    propertyType: 'casa',
    currency: 'USD',
  });
  await createViaApi(users.agenteA, {
    title: 'Departamento en Alquiler Belgrano',
    location: 'Belgrano, CABA',
    operation: 'alquiler',
    propertyType: 'departamento',
    currency: 'ARS',
    price: 800000,
  });
  await createViaApi(users.agenteA, {
    title: 'Oficina corporativa Recoleta',
    location: 'Recoleta, CABA',
    operation: 'alquiler',
    propertyType: 'oficina',
    currency: 'USD',
    price: 1800,
  });

  const regexSearch = await request(app).get('/api/properties').query({ search: '(especial) .*' });
  assert.equal(regexSearch.status, 200);
  assert.equal(regexSearch.body.total, 1);
  assert.equal(regexSearch.body.items[0].title, 'Casa (especial) .* en Palermo');

  const alquiler = await request(app).get('/api/properties').query({ operation: 'alquiler' });
  assert.equal(alquiler.body.total, 2);

  const oficina = await request(app).get('/api/properties').query({ propertyType: 'oficina' });
  assert.equal(oficina.body.total, 1);
  assert.equal(oficina.body.items[0].title, 'Oficina corporativa Recoleta');

  const ars = await request(app).get('/api/properties').query({ currency: 'ARS' });
  assert.equal(ars.body.total, 1);
  assert.equal(ars.body.items[0].currency, 'ARS');

  const noResults = await request(app).get('/api/properties').query({ search: 'sin-resultados' });
  assert.equal(noResults.body.total, 0);
  assert.deepEqual(noResults.body.items, []);
  assert.equal(noResults.body.totalPages, 1);
});

test('filtros numéricos, amenities, featured, ids y orden funcionan', async () => {
  const barata = await createViaApi(users.agenteA, {
    title: 'Propiedad económica de prueba',
    price: 100000,
    bedrooms: 1,
    bathrooms: 1,
    amenities: ['balcon'],
    featured: false,
    operation: 'venta',
  });
  const media = await createViaApi(users.agenteA, {
    title: 'Propiedad intermedia de prueba',
    price: 200000,
    bedrooms: 3,
    bathrooms: 2,
    amenities: ['balcon', 'pileta'],
    featured: true,
    operation: 'venta',
  });
  const cara = await createViaApi(users.agenteA, {
    title: 'Propiedad premium de prueba',
    price: 400000,
    bedrooms: 4,
    bathrooms: 4,
    amenities: ['pileta', 'jardin'],
    featured: false,
    operation: 'alquiler',
  });

  const byPrice = await request(app)
    .get('/api/properties')
    .query({ minPrice: 150000, maxPrice: 450000, sort: 'price' });
  assert.deepEqual(
    byPrice.body.items.map((item) => item.price),
    [200000, 400000]
  );

  const byBedrooms = await request(app).get('/api/properties').query({ bedrooms: 3 });
  assert.equal(byBedrooms.body.total, 2);

  const byBathrooms = await request(app).get('/api/properties').query({ bathrooms: 4 });
  assert.equal(byBathrooms.body.total, 1);
  assert.equal(byBathrooms.body.items[0].price, 400000);

  const byAmenities = await request(app)
    .get('/api/properties')
    .query({ amenities: 'balcon,pileta' });
  assert.equal(byAmenities.body.total, 1);
  assert.equal(byAmenities.body.items[0]._id, media._id);

  const featured = await request(app).get('/api/properties').query({ featured: 'true' });
  assert.equal(featured.body.total, 1);
  assert.equal(featured.body.items[0]._id, media._id);

  const ids = await request(app)
    .get('/api/properties')
    .query({ ids: `${barata._id},${cara._id}` });
  assert.equal(ids.body.total, 2);
  assert.deepEqual(
    ids.body.items.map((item) => item._id).sort(),
    [barata._id, cara._id].sort()
  );

  const desc = await request(app).get('/api/properties').query({ sort: '-price' });
  assert.deepEqual(
    desc.body.items.map((item) => item.price),
    [400000, 200000, 100000]
  );
});

test('paginación respeta page y limit', async () => {
  for (let i = 1; i <= 5; i += 1) {
    await createViaApi(users.agenteA, {
      title: `Propiedad número ${i} de prueba`,
      price: i * 100000,
    });
  }

  const page1 = await request(app).get('/api/properties').query({ page: 1, limit: 2 });
  assert.equal(page1.body.total, 5);
  assert.equal(page1.body.totalPages, 3);
  assert.equal(page1.body.items.length, 2);

  const page3 = await request(app).get('/api/properties').query({ page: 3, limit: 2 });
  assert.equal(page3.body.items.length, 1);

  const page4 = await request(app).get('/api/properties').query({ page: 4, limit: 2 });
  assert.equal(page4.body.items.length, 0);
});

test('parámetros inválidos devuelven 400 y nunca 500', async () => {
  const invalidQueries = [
    { page: '0' },
    { page: 'abc' },
    { limit: '999' },
    { sort: 'invalido' },
    { minPrice: '500', maxPrice: '100' },
    { operation: 'permuta' },
    { propertyType: 'castillo' },
    { ids: 'no-es-un-id' },
    { featured: 'otro' },
  ];

  for (const query of invalidQueries) {
    const res = await request(app).get('/api/properties').query(query);
    assert.equal(res.status, 400, `Query inválida ${JSON.stringify(query)}`);
    assert.equal(res.body.code, 'VALIDATION_ERROR');
  }
});

test('GET /api/properties/:id devuelve detalle, 400 por ID inválido y 404 si no existe', async () => {
  const property = await createViaApi(users.agenteA, { title: 'Detalle de propiedad' });

  const ok = await request(app).get(`/api/properties/${property._id}`);
  assert.equal(ok.status, 200);
  assert.equal(ok.body.title, 'Detalle de propiedad');
  assert.equal(ok.body.user.email, undefined);

  const invalid = await request(app).get('/api/properties/123');
  assert.equal(invalid.status, 400);

  const missing = await request(app).get('/api/properties/507f1f77bcf86cd799439011');
  assert.equal(missing.status, 404);
  assert.equal(missing.body.code, 'NOT_FOUND');
});

test('POST /api/properties exige autenticación y rol habilitado', async () => {
  const body = validProperty();

  const noAuth = await request(app).post('/api/properties').send(body);
  assert.equal(noAuth.status, 401);

  const invitado = await request(app)
    .post('/api/properties')
    .set(authHeader(users.invitado))
    .send(body);
  assert.equal(invitado.status, 403);
  assert.equal(invitado.body.code, 'FORBIDDEN');
});

test('POST /api/properties crea la propiedad con dueño del token', async () => {
  const res = await request(app)
    .post('/api/properties')
    .set(authHeader(users.agenteA))
    .send({
      ...validProperty({ title: 'Propiedad creada por API' }),
      user: String(users.agenteB._id),
      role: 'admin',
      __v: 9,
    });

  assert.equal(res.status, 201);
  assert.equal(res.body.title, 'Propiedad creada por API');
  assert.equal(res.body.user._id, String(users.agenteA._id));
  assert.equal(res.body.user.username, 'agente_a');
  assert.equal(res.body.user.phone, '+54 9 11 5555 0199');
  assert.equal(res.body.user.email, undefined);

  const stored = await Property.findById(res.body._id).lean();
  assert.equal(String(stored.user), String(users.agenteA._id));
});

test('POST /api/properties valida el cuerpo', async () => {
  const res = await request(app)
    .post('/api/properties')
    .set(authHeader(users.agenteA))
    .send({
      title: 'abc',
      description: 'corta',
      price: -50,
      bedrooms: 2,
      bathrooms: 1,
      location: 'x',
      images: ['javascript:alert(1)'],
    });

  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'VALIDATION_ERROR');
  const paths = res.body.details.map((detail) => detail.path);
  assert.ok(paths.includes('title'));
  assert.ok(paths.includes('description'));
  assert.ok(paths.includes('price'));
  assert.ok(paths.includes('location'));
  assert.ok(paths.includes('images.0'));
});

test('PUT /api/properties/:id permite al dueño y al admin, no a otro agente ni invitado', async () => {
  const property = await createViaApi(users.agenteA);
  const update = validProperty({ title: 'Título actualizado por dueño', price: 222222 });

  const otherAgent = await request(app)
    .put(`/api/properties/${property._id}`)
    .set(authHeader(users.agenteB))
    .send(update);
  assert.equal(otherAgent.status, 403);

  const guest = await request(app)
    .put(`/api/properties/${property._id}`)
    .set(authHeader(users.invitado))
    .send(update);
  assert.equal(guest.status, 403);

  const owner = await request(app)
    .put(`/api/properties/${property._id}`)
    .set(authHeader(users.agenteA))
    .send({ ...update, user: String(users.agenteB._id) });
  assert.equal(owner.status, 200);
  assert.equal(owner.body.title, 'Título actualizado por dueño');
  assert.equal(owner.body.price, 222222);
  assert.equal(owner.body.user._id, String(users.agenteA._id));

  const admin = await request(app)
    .put(`/api/properties/${property._id}`)
    .set(authHeader(users.admin))
    .send(validProperty({ title: 'Título actualizado por admin' }));
  assert.equal(admin.status, 200);
  assert.equal(admin.body.title, 'Título actualizado por admin');

  const invalid = await request(app)
    .put(`/api/properties/${property._id}`)
    .set(authHeader(users.agenteA))
    .send({ ...validProperty(), price: -10 });
  assert.equal(invalid.status, 400);

  const missing = await request(app)
    .put('/api/properties/507f1f77bcf86cd799439011')
    .set(authHeader(users.admin))
    .send(validProperty());
  assert.equal(missing.status, 404);
});

test('DELETE /api/properties/:id respeta permisos y borra de verdad', async () => {
  const property = await createViaApi(users.agenteA);

  const otherAgent = await request(app)
    .delete(`/api/properties/${property._id}`)
    .set(authHeader(users.agenteB));
  assert.equal(otherAgent.status, 403);

  const guest = await request(app)
    .delete(`/api/properties/${property._id}`)
    .set(authHeader(users.invitado));
  assert.equal(guest.status, 403);

  const owner = await request(app)
    .delete(`/api/properties/${property._id}`)
    .set(authHeader(users.agenteA));
  assert.equal(owner.status, 204);

  const afterDelete = await request(app).get(`/api/properties/${property._id}`);
  assert.equal(afterDelete.status, 404);

  const otherProperty = await createViaApi(users.agenteB, { title: 'Propiedad para admin' });
  const adminDelete = await request(app)
    .delete(`/api/properties/${otherProperty._id}`)
    .set(authHeader(users.admin));
  assert.equal(adminDelete.status, 204);

  const missing = await request(app)
    .delete('/api/properties/507f1f77bcf86cd799439011')
    .set(authHeader(users.admin));
  assert.equal(missing.status, 404);
});

test('GET /api/properties/mine devuelve solo las propiedades propias', async () => {
  await createViaApi(users.agenteA, { title: 'Propia de agente A' });
  await createViaApi(users.agenteB, { title: 'Propia de agente B' });
  await createViaApi(users.agenteB, { title: 'Otra de agente B' });

  const noAuth = await request(app).get('/api/properties/mine');
  assert.equal(noAuth.status, 401);

  const guest = await request(app).get('/api/properties/mine').set(authHeader(users.invitado));
  assert.equal(guest.status, 403);

  const mineA = await request(app).get('/api/properties/mine').set(authHeader(users.agenteA));
  assert.equal(mineA.status, 200);
  assert.equal(mineA.body.total, 1);
  assert.equal(mineA.body.items[0].title, 'Propia de agente A');

  const mineB = await request(app).get('/api/properties/mine').set(authHeader(users.agenteB));
  assert.equal(mineB.body.total, 2);

  const adminMine = await request(app).get('/api/properties/mine').set(authHeader(users.admin));
  assert.equal(adminMine.status, 200);
  assert.equal(adminMine.body.total, 0);
});

test('GET /api/health responde ok con estado de base de datos', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.db, 'connected');
  assert.equal(typeof res.body.uptime, 'number');
});
