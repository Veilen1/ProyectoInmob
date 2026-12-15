import test from 'node:test';
import assert from 'node:assert/strict';
import { v2 as cloudinary } from 'cloudinary';
import { escapeRegex } from '../utils/escapeRegex.js';
import { buildPropertyFilter } from '../utils/propertyFilter.js';
import {
  serializeProperty,
  serializePublicUser,
  serializeUser,
} from '../utils/serializers.js';
import { ApiError } from '../utils/ApiError.js';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/authSchemas.js';
import {
  objectIdSchema,
  propertyBodySchema,
  propertyQuerySchema,
} from '../validators/propertySchemas.js';
import {
  createUploadSignature,
  getCloudinaryConfig,
  getUploadStatus,
} from '../services/cloudinaryService.js';
import { DEMO_PROPERTIES, DEMO_USERS } from '../services/seedService.js';

test('escapeRegex escapa caracteres especiales de regex', () => {
  assert.equal(escapeRegex('Casa (especial) .*+?'), 'Casa \\(especial\\) \\.\\*\\+\\?');
  assert.equal(escapeRegex(''), '');
  assert.equal(escapeRegex(undefined), '');
});

test('buildPropertyFilter arma filtros combinados correctamente', () => {
  const filter = buildPropertyFilter({
    search: 'Palermo (Soho)',
    operation: 'venta',
    propertyType: 'departamento',
    currency: 'USD',
    minPrice: 100000,
    maxPrice: 200000,
    bedrooms: 2,
    bathrooms: 1,
    amenities: ['balcon', 'pileta'],
    featured: true,
    ids: ['507f1f77bcf86cd799439011'],
  });

  assert.equal(filter.operation, 'venta');
  assert.equal(filter.propertyType, 'departamento');
  assert.equal(filter.currency, 'USD');
  assert.deepEqual(filter.price, { $gte: 100000, $lte: 200000 });
  assert.deepEqual(filter.bedrooms, { $gte: 2 });
  assert.deepEqual(filter.bathrooms, { $gte: 1 });
  assert.deepEqual(filter.amenities, { $all: ['balcon', 'pileta'] });
  assert.equal(filter.featured, true);
  assert.deepEqual(filter._id, { $in: ['507f1f77bcf86cd799439011'] });
  assert.equal(filter.$or.length, 4);
  assert.ok(filter.$or[0].title instanceof RegExp);
  assert.ok(filter.$or[0].title.test('Casa en Palermo (Soho)'));
  assert.ok(!filter.$or[0].title.test('Casa en Palermo Soho'));
});

test('buildPropertyFilter devuelve objeto vacío sin filtros', () => {
  assert.deepEqual(buildPropertyFilter({}), {});
});

test('serializers no exponen contraseña ni email en propiedades públicas', () => {
  const user = {
    _id: '507f1f77bcf86cd799439011',
    username: 'sofia',
    email: 'sofia@example.com',
    password: 'hash-secreto',
    role: 'inmobiliario',
    phone: '+54 9 11 5555 0101',
    bio: 'Hola',
  };

  const own = serializeUser(user);
  assert.deepEqual(own, {
    id: '507f1f77bcf86cd799439011',
    username: 'sofia',
    email: 'sofia@example.com',
    role: 'inmobiliario',
    phone: '+54 9 11 5555 0101',
    bio: 'Hola',
  });
  assert.equal(own.password, undefined);

  const publicUser = serializePublicUser(user);
  assert.equal(publicUser.email, undefined);
  assert.equal(publicUser.password, undefined);
  assert.equal(publicUser._id, user._id);
  assert.equal(publicUser.phone, user.phone);

  assert.deepEqual(serializePublicUser(null), null);
  assert.deepEqual(serializePublicUser('507f1f77bcf86cd799439011'), {
    _id: '507f1f77bcf86cd799439011',
    username: '',
    phone: '',
  });
});

test('serializeProperty normaliza defaults y oculta el email del anunciante', () => {
  const raw = {
    _id: '507f1f77bcf86cd799439012',
    title: 'Casa de prueba',
    description: 'Descripción de prueba con más de veinte caracteres.',
    price: 100000,
    bedrooms: 3,
    bathrooms: 2,
    location: 'Belgrano, CABA',
    user: {
      _id: '507f1f77bcf86cd799439011',
      username: 'sofia',
      email: 'sofia@example.com',
      phone: '+54 9 11 5555 0101',
    },
    createdAt: '2026-01-01T00:00:00.000Z',
  };

  const result = serializeProperty(raw);
  assert.equal(result.operation, 'venta');
  assert.equal(result.propertyType, 'departamento');
  assert.equal(result.currency, 'USD');
  assert.equal(result.parking, 0);
  assert.equal(result.area, 0);
  assert.deepEqual(result.amenities, []);
  assert.deepEqual(result.images, []);
  assert.equal(result.user.email, undefined);
  assert.equal(result.user._id, raw.user._id);
  assert.equal(result.__v, undefined);
});

test('serializeProperty soporta documentos de Mongoose', () => {
  const fakeDoc = {
    _id: '507f1f77bcf86cd799439012',
    title: 'Doc',
    description: 'Descripción de prueba con más de veinte caracteres.',
    price: 10,
    bedrooms: 1,
    bathrooms: 1,
    location: 'Lugar',
    toObject: () => ({
      _id: '507f1f77bcf86cd799439012',
      title: 'Doc',
      description: 'Descripción de prueba con más de veinte caracteres.',
      price: 10,
      bedrooms: 1,
      bathrooms: 1,
      location: 'Lugar',
      user: '507f1f77bcf86cd799439011',
    }),
  };
  const result = serializeProperty(fakeDoc);
  assert.equal(result.user._id, '507f1f77bcf86cd799439011');
});

test('ApiError expone status, code y details', () => {
  const error = ApiError.badRequest('Falla', [{ path: 'x', message: 'y' }]);
  assert.equal(error.statusCode, 400);
  assert.equal(error.code, 'VALIDATION_ERROR');
  assert.deepEqual(error.details, [{ path: 'x', message: 'y' }]);
  assert.equal(ApiError.unauthorized().statusCode, 401);
  assert.equal(ApiError.forbidden().statusCode, 403);
  assert.equal(ApiError.notFound().statusCode, 404);
  assert.equal(ApiError.serviceUnavailable().statusCode, 503);
});

test('registerSchema normaliza email/usuario y descarta campos desconocidos como role', () => {
  const parsed = registerSchema.parse({
    username: '  nueva_persona  ',
    email: '  Nueva@Ejemplo.COM ',
    password: 'Password123',
    role: 'admin',
  });
  assert.deepEqual(parsed, {
    username: 'nueva_persona',
    email: 'nueva@ejemplo.com',
    password: 'Password123',
  });
});

test('registerSchema y loginSchema rechazan datos inválidos', () => {
  assert.equal(registerSchema.safeParse({ username: 'ab', email: 'x', password: '123' }).success, false);
  assert.equal(registerSchema.safeParse({ username: 'valido', email: 'a@b.com', password: 'corta' }).success, false);
  assert.equal(loginSchema.safeParse({ email: 'mal', password: 'x' }).success, false);
  assert.equal(loginSchema.safeParse({ email: 'a@b.com', password: '' }).success, false);
});

test('updateProfileSchema exige contraseña actual y nueva juntas', () => {
  assert.equal(updateProfileSchema.safeParse({ bio: 'Hola' }).success, true);
  assert.equal(updateProfileSchema.safeParse({ newPassword: 'Nueva1234' }).success, false);
  assert.equal(updateProfileSchema.safeParse({ currentPassword: 'Actual123' }).success, false);
  assert.equal(
    updateProfileSchema.safeParse({
      currentPassword: 'Actual123',
      newPassword: 'Nueva1234',
    }).success,
    true
  );
});

test('propertyBodySchema acepta payload completo y aplica defaults', () => {
  const parsed = propertyBodySchema.parse({
    title: '  Casa en Palermo  ',
    description: '  Descripción válida con más de veinte caracteres para la propiedad.  ',
    price: '150000',
    bedrooms: '3',
    bathrooms: 2,
    location: '  Palermo, CABA ',
    images: [' https://example.com/a.jpg ', ''],
  });
  assert.equal(parsed.title, 'Casa en Palermo');
  assert.equal(parsed.price, 150000);
  assert.equal(parsed.bedrooms, 3);
  assert.equal(parsed.operation, 'venta');
  assert.equal(parsed.propertyType, 'departamento');
  assert.equal(parsed.currency, 'USD');
  assert.equal(parsed.parking, 0);
  assert.equal(parsed.expenses, 0);
  assert.equal(parsed.area, 0);
  assert.equal(parsed.featured, false);
  assert.deepEqual(parsed.images, ['https://example.com/a.jpg']);
  assert.deepEqual(parsed.amenities, []);
});

test('propertyBodySchema rechaza datos inválidos', () => {
  const base = {
    title: 'Casa válida',
    description: 'Descripción válida con más de veinte caracteres.',
    price: 100,
    bedrooms: 1,
    bathrooms: 1,
    location: 'Palermo, CABA',
  };
  assert.equal(propertyBodySchema.safeParse({ ...base, title: 'abc' }).success, false);
  assert.equal(propertyBodySchema.safeParse({ ...base, description: 'corta' }).success, false);
  assert.equal(propertyBodySchema.safeParse({ ...base, price: -1 }).success, false);
  assert.equal(propertyBodySchema.safeParse({ ...base, bedrooms: 1.5 }).success, false);
  assert.equal(propertyBodySchema.safeParse({ ...base, operation: 'permuta' }).success, false);
  assert.equal(propertyBodySchema.safeParse({ ...base, propertyType: 'castillo' }).success, false);
  assert.equal(propertyBodySchema.safeParse({ ...base, currency: 'EUR' }).success, false);
  assert.equal(
    propertyBodySchema.safeParse({ ...base, images: ['javascript:alert(1)'] }).success,
    false
  );
  assert.equal(
    propertyBodySchema.safeParse({ ...base, images: ['ftp://example.com/a.jpg'] }).success,
    false
  );
  assert.equal(
    propertyBodySchema.safeParse({
      ...base,
      images: Array.from({ length: 11 }, (_, i) => `https://example.com/${i}.jpg`),
    }).success,
    false
  );
  assert.equal(
    propertyBodySchema.safeParse({ ...base, amenities: ['inventada'] }).success,
    false
  );
  assert.equal(propertyBodySchema.safeParse({ ...base, whatsapp: 'abc' }).success, false);
});

test('propertyBodySchema deduplica amenities y acepta string separado por comas', () => {
  const parsed = propertyBodySchema.parse({
    title: 'Casa válida',
    description: 'Descripción válida con más de veinte caracteres.',
    price: 100,
    bedrooms: 1,
    bathrooms: 1,
    location: 'Palermo, CABA',
    amenities: 'pileta, pileta, jardin',
  });
  assert.deepEqual(parsed.amenities, ['pileta', 'jardin']);
});

test('propertyQuerySchema aplica defaults y coerciones', () => {
  const parsed = propertyQuerySchema.parse({
    page: '2',
    limit: '5',
    minPrice: '100',
    maxPrice: '500',
    bedrooms: '2',
    amenities: 'pileta,balcon',
    featured: 'true',
    ids: '507f1f77bcf86cd799439011,507f1f77bcf86cd799439012',
    search: '  Palermo  ',
  });
  assert.equal(parsed.page, 2);
  assert.equal(parsed.limit, 5);
  assert.equal(parsed.minPrice, 100);
  assert.equal(parsed.maxPrice, 500);
  assert.equal(parsed.bedrooms, 2);
  assert.deepEqual(parsed.amenities, ['pileta', 'balcon']);
  assert.equal(parsed.featured, true);
  assert.deepEqual(parsed.ids, ['507f1f77bcf86cd799439011', '507f1f77bcf86cd799439012']);
  assert.equal(parsed.search, 'Palermo');
  assert.equal(parsed.sort, '-createdAt');

  const defaults = propertyQuerySchema.parse({});
  assert.equal(defaults.page, 1);
  assert.equal(defaults.limit, 12);
  assert.equal(defaults.amenities, undefined);
});

test('propertyQuerySchema rechaza parámetros fuera de rango', () => {
  assert.equal(propertyQuerySchema.safeParse({ page: '0' }).success, false);
  assert.equal(propertyQuerySchema.safeParse({ limit: '999' }).success, false);
  assert.equal(propertyQuerySchema.safeParse({ sort: 'invalido' }).success, false);
  assert.equal(propertyQuerySchema.safeParse({ minPrice: '500', maxPrice: '100' }).success, false);
  assert.equal(propertyQuerySchema.safeParse({ ids: 'no-es-id' }).success, false);
  assert.equal(propertyQuerySchema.safeParse({ featured: 'quizas' }).success, false);
});

test('objectIdSchema valida IDs de Mongo', () => {
  assert.equal(objectIdSchema.safeParse({ id: '507f1f77bcf86cd799439011' }).success, true);
  assert.equal(objectIdSchema.safeParse({ id: '123' }).success, false);
});

test('cloudinaryService lee configuración y firma sin exponer el secreto', () => {
  const previous = {
    name: process.env.CLOUDINARY_CLOUD_NAME,
    key: process.env.CLOUDINARY_API_KEY,
    secret: process.env.CLOUDINARY_API_SECRET,
  };
  try {
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    assert.equal(getCloudinaryConfig().configured, false);
    assert.equal(getUploadStatus().configured, false);
    assert.throws(() => createUploadSignature(), /no está configurado/);

    process.env.CLOUDINARY_CLOUD_NAME = 'demo-cloud';
    process.env.CLOUDINARY_API_KEY = '123456789';
    process.env.CLOUDINARY_API_SECRET = 'super-secreto';

    assert.equal(getCloudinaryConfig().configured, true);
    assert.equal(getUploadStatus().configured, true);

    const timestamp = 1700000000;
    const result = createUploadSignature({
      folder: 'atelier-inmobiliario/propiedades',
      timestamp,
    });

    const expected = cloudinary.utils.api_sign_request(
      { folder: 'atelier-inmobiliario/propiedades', timestamp },
      'super-secreto'
    );

    assert.equal(result.signature, expected);
    assert.equal(result.cloudName, 'demo-cloud');
    assert.equal(result.apiKey, '123456789');
    assert.equal(result.folder, 'atelier-inmobiliario/propiedades');
    assert.equal(result.timestamp, timestamp);
    assert.equal(JSON.stringify(result).includes('super-secreto'), false);
    assert.equal(result.allowedFormats.includes('jpg'), true);
    assert.equal(result.maxBytes, 8 * 1024 * 1024);
  } finally {
    if (previous.name === undefined) delete process.env.CLOUDINARY_CLOUD_NAME;
    else process.env.CLOUDINARY_CLOUD_NAME = previous.name;
    if (previous.key === undefined) delete process.env.CLOUDINARY_API_KEY;
    else process.env.CLOUDINARY_API_KEY = previous.key;
    if (previous.secret === undefined) delete process.env.CLOUDINARY_API_SECRET;
    else process.env.CLOUDINARY_API_SECRET = previous.secret;
  }
});

test('datos demo son consistentes con los esquemas y tienen owners válidos', () => {
  const userKeys = new Set(DEMO_USERS.map((user) => user.key));
  assert.equal(userKeys.size, DEMO_USERS.length);
  assert.equal(new Set(DEMO_USERS.map((user) => user.email)).size, DEMO_USERS.length);
  assert.ok(DEMO_USERS.some((user) => user.role === 'admin'));
  assert.ok(DEMO_USERS.some((user) => user.role === 'inmobiliario'));
  assert.ok(DEMO_USERS.some((user) => user.role === 'invitado'));

  const titles = new Set();
  for (const property of DEMO_PROPERTIES) {
    assert.ok(userKeys.has(property.ownerKey), `ownerKey inválido: ${property.ownerKey}`);
    const { ownerKey: _ownerKey, ...body } = property;
    const parsed = propertyBodySchema.safeParse(body);
    assert.equal(parsed.success, true, `Propiedad demo inválida: ${property.title}`);
    assert.equal(titles.has(property.title), false, `Título duplicado: ${property.title}`);
    titles.add(property.title);
  }
  assert.ok(DEMO_PROPERTIES.length >= 10);
  assert.ok(DEMO_PROPERTIES.some((p) => p.operation === 'alquiler'));
  assert.ok(DEMO_PROPERTIES.some((p) => p.featured));
});
