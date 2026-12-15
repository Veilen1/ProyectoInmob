export const TOKEN_KEY = 'atelier_token';
export const FAVORITES_KEY = 'atelier_favoritos_v1';
export const DRAFT_KEY = 'atelier_borrador_propiedad_v1';

export const OPERATIONS = [
  { value: 'venta', label: 'Venta', searchLabel: 'Comprar' },
  { value: 'alquiler', label: 'Alquiler', searchLabel: 'Alquilar' },
];
export const OPERATION_VALUES = OPERATIONS.map((item) => item.value);
export const OPERATION_LABELS = Object.fromEntries(OPERATIONS.map((item) => [item.value, item.label]));

export const PROPERTY_TYPES = [
  { value: 'casa', label: 'Casa', plural: 'Casas' },
  { value: 'departamento', label: 'Departamento', plural: 'Departamentos' },
  { value: 'ph', label: 'PH', plural: 'PH' },
  { value: 'terreno', label: 'Terreno', plural: 'Terrenos' },
  { value: 'local', label: 'Local', plural: 'Locales' },
  { value: 'oficina', label: 'Oficina', plural: 'Oficinas' },
  { value: 'campo', label: 'Campo', plural: 'Campos' },
  { value: 'cochera', label: 'Cochera', plural: 'Cocheras' },
];
export const PROPERTY_TYPE_VALUES = PROPERTY_TYPES.map((item) => item.value);
export const PROPERTY_TYPE_LABELS = Object.fromEntries(
  PROPERTY_TYPES.map((item) => [item.value, item.label])
);
export const PROPERTY_TYPE_PLURAL = Object.fromEntries(
  PROPERTY_TYPES.map((item) => [item.value, item.plural])
);

export const CURRENCIES = ['USD', 'ARS'];

export const AMENITIES = [
  { value: 'pileta', label: 'Pileta' },
  { value: 'jardin', label: 'Jardín' },
  { value: 'balcon', label: 'Balcón' },
  { value: 'parrilla', label: 'Parrilla' },
  { value: 'seguridad', label: 'Seguridad 24 hs' },
  { value: 'ascensor', label: 'Ascensor' },
  { value: 'aire_acondicionado', label: 'Aire acondicionado' },
  { value: 'amoblado', label: 'Amoblado' },
  { value: 'apto_credito', label: 'Apto crédito' },
  { value: 'apto_profesional', label: 'Apto profesional' },
];
export const AMENITY_VALUES = AMENITIES.map((item) => item.value);
export const AMENITY_LABELS = Object.fromEntries(AMENITIES.map((item) => [item.value, item.label]));

export const SORT_OPTIONS = [
  { value: '-createdAt', label: 'Más recientes' },
  { value: 'price', label: 'Menor precio' },
  { value: '-price', label: 'Mayor precio' },
];

export const ROLE_LABELS = {
  admin: 'Administración',
  inmobiliario: 'Inmobiliaria',
  invitado: 'Visitante',
};

export const CAN_PUBLISH_ROLES = ['admin', 'inmobiliario'];

export const NEIGHBORHOODS = [
  'Palermo',
  'Belgrano',
  'Recoleta',
  'Caballito',
  'Puerto Madero',
  'Colegiales',
  'Villa Crespo',
  'San Telmo',
  'Núñez',
  'Almagro',
  'Pilar',
  'Tigre',
];

export const EXPLORE_TYPES = ['casa', 'departamento', 'ph', 'terreno', 'oficina'];
