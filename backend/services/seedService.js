import User from '../models/User.js';
import Property from '../models/Property.js';

export const DEMO_USERS = [
  {
    key: 'admin',
    username: 'atelier_admin',
    email: 'admin@atelier.test',
    password: 'Admin1234!',
    role: 'admin',
    phone: '+54 9 11 5555 0100',
    bio: 'Equipo de Atelier Inmobiliario. Curaduría de propiedades en Buenos Aires.',
  },
  {
    key: 'sofia',
    username: 'sofia_agente',
    email: 'sofia@atelier.test',
    password: 'Agente1234!',
    role: 'inmobiliario',
    phone: '+54 9 11 5555 0101',
    bio: 'Agente inmobiliaria especializada en Palermo, Recoleta y Belgrano.',
  },
  {
    key: 'martin',
    username: 'martin_agente',
    email: 'martin@atelier.test',
    password: 'Agente1234!',
    role: 'inmobiliario',
    phone: '+54 9 11 5555 0102',
    bio: 'Asesor inmobiliario en zona norte y CABA.',
  },
  {
    key: 'visitante',
    username: 'visitante_demo',
    email: 'visitante@atelier.test',
    password: 'Visita1234!',
    role: 'invitado',
    phone: '',
    bio: '',
  },
];

const IMG = {
  house1: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80',
  house2: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80',
  house3: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80',
  house4: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1600&q=80',
  house5: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=80',
  house6: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=80',
  house7: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1600&q=80',
  house8: 'https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1600&q=80',
  house9: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1600&q=80',
  apt1: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80',
  apt2: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1600&q=80',
  apt3: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=80',
  apt4: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1600&q=80',
  apt5: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80',
};

export const DEMO_PROPERTIES = [
  {
    ownerKey: 'sofia',
    title: 'Departamento luminoso en Palermo Soho',
    description:
      'Dos ambientes a estrenar con balcón corrido al frente, cocina integrada y excelente ubicación a metros de Plaza Serrano. Ideal para vivir o invertir.',
    operation: 'venta',
    propertyType: 'departamento',
    currency: 'USD',
    price: 245000,
    expenses: 0,
    bedrooms: 2,
    bathrooms: 2,
    parking: 1,
    area: 78,
    location: 'Palermo, CABA',
    address: 'Gorriti 4800',
    amenities: ['balcon', 'aire_acondicionado', 'apto_credito', 'ascensor'],
    featured: true,
    images: [IMG.apt1, IMG.apt5, IMG.apt4],
  },
  {
    ownerKey: 'sofia',
    title: 'Casa con jardín y pileta en Belgrano',
    description:
      'Imponente casa sobre lote propio de 320 m² con jardín parquizado, pileta climatizada, parrilla cubierta y cochera doble. Terminaciones de primera calidad en zona residencial.',
    operation: 'venta',
    propertyType: 'casa',
    currency: 'USD',
    price: 890000,
    expenses: 0,
    bedrooms: 4,
    bathrooms: 3,
    parking: 2,
    area: 320,
    location: 'Belgrano, CABA',
    address: 'Virrey del Pino 2600',
    amenities: ['pileta', 'jardin', 'parrilla', 'seguridad', 'apto_credito'],
    featured: true,
    images: [IMG.house1, IMG.house4, IMG.house7],
  },
  {
    ownerKey: 'martin',
    title: 'Monoambiente a estrenar en Villa Crespo',
    description:
      'Monoambiente ideal para estudiantes o profesionales, totalmente amoblado y equipado. A dos cuadras de la estación Malabia y con excelente conectividad.',
    operation: 'alquiler',
    propertyType: 'departamento',
    currency: 'ARS',
    price: 780000,
    expenses: 95000,
    bedrooms: 1,
    bathrooms: 1,
    parking: 0,
    area: 42,
    location: 'Villa Crespo, CABA',
    address: 'Av. Corrientes 5400',
    amenities: ['balcon', 'ascensor', 'aire_acondicionado', 'amoblado'],
    featured: false,
    images: [IMG.apt2, IMG.apt3],
  },
  {
    ownerKey: 'sofia',
    title: 'PH reciclado a nuevo en Colegiales',
    description:
      'PH de tres ambientes reciclado íntegramente en 2024, con patio propio, parrilla y entrada independiente. Muy luminoso y silencioso, apto crédito hipotecario.',
    operation: 'venta',
    propertyType: 'ph',
    currency: 'USD',
    price: 198000,
    expenses: 0,
    bedrooms: 3,
    bathrooms: 2,
    parking: 1,
    area: 110,
    location: 'Colegiales, CABA',
    address: 'Conde 1200',
    amenities: ['parrilla', 'jardin', 'apto_credito'],
    featured: false,
    images: [IMG.house8, IMG.apt4],
  },
  {
    ownerKey: 'martin',
    title: 'Departamento premium en Puerto Madero',
    description:
      'Tres ambientes con vista directa al dique y amplio balcón aterrazado. Torre con pileta, gimnasio, seguridad 24 hs y cochera cubierta. Se alquila totalmente amoblado.',
    operation: 'alquiler',
    propertyType: 'departamento',
    currency: 'USD',
    price: 2800,
    expenses: 420,
    bedrooms: 3,
    bathrooms: 3,
    parking: 2,
    area: 145,
    location: 'Puerto Madero, CABA',
    address: 'Juana Manso 1200',
    amenities: ['pileta', 'seguridad', 'ascensor', 'aire_acondicionado', 'amoblado'],
    featured: true,
    images: [IMG.apt5, IMG.apt1, IMG.apt3],
  },
  {
    ownerKey: 'martin',
    title: 'Casa quinta en Pilar con parque',
    description:
      'Espectacular propiedad en barrio cerrado con parque de 1.200 m², pileta, quincho cerrado y casa de huéspedes. Cinco dormitorios en suite y cochera para tres vehículos.',
    operation: 'venta',
    propertyType: 'casa',
    currency: 'USD',
    price: 650000,
    expenses: 0,
    bedrooms: 5,
    bathrooms: 4,
    parking: 3,
    area: 480,
    location: 'Pilar, Buenos Aires',
    address: 'Los Álamos, Km 48',
    amenities: ['pileta', 'jardin', 'parrilla', 'seguridad'],
    featured: false,
    images: [IMG.house5, IMG.house6, IMG.house9],
  },
  {
    ownerKey: 'sofia',
    title: 'Departamento a estrenar en Núñez',
    description:
      'Tres ambientes en torre nueva con balcón al parque, pileta en la terraza y SUM. Excelente ubicación cerca de la Ciudad Universitaria y del tren Mitre.',
    operation: 'venta',
    propertyType: 'departamento',
    currency: 'USD',
    price: 310000,
    expenses: 0,
    bedrooms: 3,
    bathrooms: 2,
    parking: 2,
    area: 102,
    location: 'Núñez, CABA',
    address: 'Av. Cabildo 3900',
    amenities: ['balcon', 'pileta', 'seguridad', 'ascensor', 'apto_credito'],
    featured: false,
    images: [IMG.apt4, IMG.apt1],
  },
  {
    ownerKey: 'sofia',
    title: 'Loft industrial en San Telmo',
    description:
      'Loft de estilo industrial con techos altos, ventanales originales y balcón interno. Apto para vivienda o estudio profesional, a metros de Plaza Dorrego.',
    operation: 'alquiler',
    propertyType: 'departamento',
    currency: 'ARS',
    price: 950000,
    expenses: 120000,
    bedrooms: 1,
    bathrooms: 1,
    parking: 1,
    area: 65,
    location: 'San Telmo, CABA',
    address: 'Defensa 900',
    amenities: ['balcon', 'aire_acondicionado', 'apto_profesional'],
    featured: false,
    images: [IMG.apt2, IMG.apt5],
  },
  {
    ownerKey: 'martin',
    title: 'Oficina en torre corporativa Recoleta',
    description:
      'Oficina en piso alto con planta libre, recepción y dos baños. Edificio con seguridad 24 hs, ascensores de alta velocidad y cochera opcional. Lista para entrar a trabajar.',
    operation: 'alquiler',
    propertyType: 'oficina',
    currency: 'USD',
    price: 1800,
    expenses: 250,
    bedrooms: 0,
    bathrooms: 2,
    parking: 1,
    area: 90,
    location: 'Recoleta, CABA',
    address: 'Av. Alvear 1800',
    amenities: ['seguridad', 'ascensor', 'aire_acondicionado', 'apto_profesional'],
    featured: false,
    images: [IMG.apt5, IMG.apt3],
  },
  {
    ownerKey: 'sofia',
    title: 'Casa moderna en Caballito',
    description:
      'Casa de tres dormitorios con jardín al fondo, parrilla y cochera. Gran living comedor con doble altura, cocina equipada y suite principal con vestidor.',
    operation: 'venta',
    propertyType: 'casa',
    currency: 'USD',
    price: 395000,
    expenses: 0,
    bedrooms: 3,
    bathrooms: 3,
    parking: 2,
    area: 190,
    location: 'Caballito, CABA',
    address: 'Doblas 1400',
    amenities: ['jardin', 'parrilla', 'apto_credito', 'aire_acondicionado'],
    featured: false,
    images: [IMG.house9, IMG.house1, IMG.house4],
  },
  {
    ownerKey: 'martin',
    title: 'Terreno en barrio cerrado en Tigre',
    description:
      'Lote de 800 m² en barrio cerrado con seguridad permanente, club house y laguna. Ideal para construir la casa de tus sueños a 40 minutos de CABA.',
    operation: 'venta',
    propertyType: 'terreno',
    currency: 'USD',
    price: 165000,
    expenses: 0,
    bedrooms: 0,
    bathrooms: 0,
    parking: 0,
    area: 800,
    location: 'Tigre, Buenos Aires',
    address: 'Santa María de Tigre',
    amenities: ['seguridad'],
    featured: false,
    images: [IMG.house6, IMG.house7],
  },
  {
    ownerKey: 'martin',
    title: 'Departamento clásico en Almagro',
    description:
      'Dos ambientes amplios con mucha luz natural, pisos de madera y balcón a la calle. Edificio con encanto y bajas expensas, a metros de Av. Rivadavia.',
    operation: 'venta',
    propertyType: 'departamento',
    currency: 'ARS',
    price: 145000000,
    expenses: 0,
    bedrooms: 2,
    bathrooms: 1,
    parking: 0,
    area: 68,
    location: 'Almagro, CABA',
    address: 'Av. Rivadavia 4500',
    amenities: ['balcon', 'ascensor'],
    featured: false,
    images: [IMG.apt3, IMG.apt2],
  },
];

/**
 * Crea o actualiza los usuarios demo y reemplaza sus propiedades.
 * Es idempotente: se puede ejecutar varias veces sin duplicar datos.
 */
export const seedDatabase = async ({ logger = console } = {}) => {
  const usersByKey = {};

  for (const spec of DEMO_USERS) {
    const { key, ...fields } = spec;
    let user = await User.findOne({ email: fields.email }).select('+password');
    if (!user) {
      user = new User(fields);
    } else {
      Object.assign(user, fields);
      user.password = fields.password;
    }
    await user.save();
    usersByKey[key] = user;
  }

  const demoUserIds = Object.values(usersByKey).map((user) => user._id);
  const { deletedCount } = await Property.deleteMany({ user: { $in: demoUserIds } });

  const docs = DEMO_PROPERTIES.map(({ ownerKey, ...property }) => ({
    ...property,
    whatsapp: usersByKey[ownerKey].phone,
    user: usersByKey[ownerKey]._id,
  }));

  const inserted = await Property.insertMany(docs);

  if (logger?.log) {
    logger.log(
      `Seed listo: ${DEMO_USERS.length} usuarios demo y ${inserted.length} propiedades (se reemplazaron ${deletedCount} previas).`
    );
  }

  return {
    users: DEMO_USERS.map(({ password: _password, ...user }) => user),
    propertiesCount: inserted.length,
    deletedProperties: deletedCount,
  };
};
