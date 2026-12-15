import { z } from 'zod';
import { AMENITIES, CURRENCIES, OPERATIONS, PROPERTY_TYPES } from '../models/Property.js';

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const imageUrl = z
  .string()
  .trim()
  .max(500, 'La URL de la imagen es demasiado larga')
  .refine(isHttpUrl, 'Cada imagen debe ser una URL válida (http/https)');

const imageArray = z.preprocess(
  (value) => {
    if (Array.isArray(value)) {
      return value
        .map((item) => (typeof item === 'string' ? item.trim() : item))
        .filter((item) => item !== '');
    }
    return value;
  },
  z.array(imageUrl).max(10, 'Máximo 10 imágenes por propiedad').default([])
);

const amenityArray = z.preprocess(
  (value) => {
    if (typeof value === 'string') {
      return value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
    if (Array.isArray(value)) return value;
    return value;
  },
  z
    .array(z.enum(AMENITIES, { error: `Amenities válidos: ${AMENITIES.join(', ')}` }))
    .transform((items) => Array.from(new Set(items)))
    .default([])
);

const booleanQuery = z.preprocess((value) => {
  if (value === 'true' || value === true || value === '1') return true;
  if (value === 'false' || value === false || value === '0') return false;
  if (value === '' || value === undefined) return undefined;
  return value;
}, z.boolean({ error: 'El valor debe ser true o false' }).optional());

const optionalTrimmedString = (max, label) =>
  z.preprocess(
    (value) => (typeof value === 'string' ? value.trim() : value),
    z
      .string({ error: `${label} inválido` })
      .max(max, `${label} demasiado largo`)
      .optional()
      .transform((value) => (value === '' ? undefined : value))
  );

export const propertyBodySchema = z.object({
  title: z
    .string({ error: 'El título es obligatorio' })
    .trim()
    .min(5, 'El título debe tener al menos 5 caracteres')
    .max(120, 'El título no puede superar 120 caracteres'),
  description: z
    .string({ error: 'La descripción es obligatoria' })
    .trim()
    .min(20, 'La descripción debe tener al menos 20 caracteres')
    .max(2000, 'La descripción no puede superar 2000 caracteres'),
  operation: z.enum(OPERATIONS, { error: 'Operación inválida (venta o alquiler)' }).default('venta'),
  propertyType: z
    .enum(PROPERTY_TYPES, { error: `Tipo de propiedad inválido` })
    .default('departamento'),
  currency: z.enum(CURRENCIES, { error: 'Moneda inválida (USD o ARS)' }).default('USD'),
  price: z.coerce
    .number({ error: 'El precio debe ser numérico' })
    .min(0, 'El precio no puede ser negativo')
    .max(1_000_000_000, 'Precio fuera de rango'),
  expenses: z.coerce
    .number({ error: 'Las expensas deben ser numéricas' })
    .min(0, 'Las expensas no pueden ser negativas')
    .max(1_000_000_000, 'Expensas fuera de rango')
    .default(0),
  bedrooms: z.coerce
    .number({ error: 'Los dormitorios deben ser numéricos' })
    .int('Los dormitorios deben ser un número entero')
    .min(0, 'Mínimo 0 dormitorios')
    .max(50, 'Máximo 50 dormitorios'),
  bathrooms: z.coerce
    .number({ error: 'Los baños deben ser numéricos' })
    .int('Los baños deben ser un número entero')
    .min(0, 'Mínimo 0 baños')
    .max(50, 'Máximo 50 baños'),
  parking: z.coerce
    .number({ error: 'Las cocheras deben ser numéricas' })
    .int('Las cocheras deben ser un número entero')
    .min(0, 'Mínimo 0 cocheras')
    .max(50, 'Máximo 50 cocheras')
    .default(0),
  area: z.coerce
    .number({ error: 'La superficie debe ser numérica' })
    .min(0, 'La superficie no puede ser negativa')
    .max(100_000, 'Superficie fuera de rango')
    .default(0),
  location: z
    .string({ error: 'La ubicación es obligatoria' })
    .trim()
    .min(3, 'La ubicación debe tener al menos 3 caracteres')
    .max(120, 'La ubicación no puede superar 120 caracteres'),
  address: z.string().trim().max(160, 'La dirección es demasiado larga').default(''),
  whatsapp: z
    .string()
    .trim()
    .max(30, 'El WhatsApp es demasiado largo')
    .regex(/^[+\d\s().-]*$/, 'WhatsApp inválido')
    .default(''),
  amenities: amenityArray,
  featured: z.preprocess((value) => {
    if (value === 'true' || value === '1') return true;
    if (value === 'false' || value === '0' || value === '') return false;
    return value;
  }, z.boolean({ error: 'Destacada debe ser true o false' }).default(false)),
  images: imageArray,
});

export const propertyQuerySchema = z
  .object({
    search: optionalTrimmedString(100, 'Búsqueda'),
    page: z.coerce.number().int().min(1, 'Página inválida').default(1),
    limit: z.coerce.number().int().min(1, 'Límite inválido').max(50, 'Máximo 50').default(12),
    sort: z
      .enum(['createdAt', '-createdAt', 'price', '-price'])
      .default('-createdAt'),
    operation: z.enum(OPERATIONS, { error: 'Operación inválida' }).optional(),
    propertyType: z.enum(PROPERTY_TYPES, { error: 'Tipo de propiedad inválido' }).optional(),
    currency: z.enum(CURRENCIES, { error: 'Moneda inválida' }).optional(),
    minPrice: z.coerce.number().min(0, 'Precio mínimo inválido').optional(),
    maxPrice: z.coerce.number().min(0, 'Precio máximo inválido').optional(),
    bedrooms: z.coerce.number().int().min(0).max(50).optional(),
    bathrooms: z.coerce.number().int().min(0).max(50).optional(),
    amenities: amenityArray.optional().transform((value) => (value && value.length ? value : undefined)),
    featured: booleanQuery,
    ids: z
      .string()
      .trim()
      .regex(/^[a-f\d]{24}(,[a-f\d]{24}){0,49}$/i, 'Lista de IDs inválida')
      .optional()
      .transform((value) => (value ? value.split(',') : undefined)),
  })
  .superRefine((data, ctx) => {
    if (data.minPrice !== undefined && data.maxPrice !== undefined && data.maxPrice < data.minPrice) {
      ctx.addIssue({
        code: 'custom',
        path: ['maxPrice'],
        message: 'maxPrice debe ser mayor o igual a minPrice',
      });
    }
  });

export const objectIdSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Identificador inválido'),
});
