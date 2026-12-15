import { z } from 'zod';
import {
  AMENITY_VALUES,
  CURRENCIES,
  DRAFT_KEY,
  OPERATION_VALUES,
  PROPERTY_TYPE_VALUES,
} from './constants.js';

export const emptyPropertyForm = () => ({
  title: '',
  description: '',
  operation: 'venta',
  propertyType: 'departamento',
  currency: 'USD',
  price: '',
  expenses: '',
  bedrooms: '',
  bathrooms: '',
  parking: '',
  area: '',
  location: '',
  address: '',
  whatsapp: '',
  amenities: [],
  featured: false,
  images: [],
});

export const propertyToForm = (property) => ({
  title: property.title || '',
  description: property.description || '',
  operation: property.operation || 'venta',
  propertyType: property.propertyType || 'departamento',
  currency: property.currency || 'USD',
  price: property.price !== undefined && property.price !== null ? String(property.price) : '',
  expenses: property.expenses ? String(property.expenses) : '',
  bedrooms:
    property.bedrooms !== undefined && property.bedrooms !== null ? String(property.bedrooms) : '',
  bathrooms:
    property.bathrooms !== undefined && property.bathrooms !== null
      ? String(property.bathrooms)
      : '',
  parking: property.parking ? String(property.parking) : '',
  area: property.area ? String(property.area) : '',
  location: property.location || '',
  address: property.address || '',
  whatsapp: property.whatsapp || '',
  amenities: Array.isArray(property.amenities) ? property.amenities : [],
  featured: Boolean(property.featured),
  images: Array.isArray(property.images) ? property.images : [],
});

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const numberField = (
  label,
  { min = 0, max = 1_000_000_000, integer = false, required = true, minMessage } = {}
) => {
  const emptyTo = (value) => {
    if (value === '' || value === null || value === undefined) return undefined;
    if (typeof value === 'string') {
      const normalized = value.trim().replace(',', '.');
      if (!normalized) return undefined;
      const parsed = Number(normalized);
      return Number.isNaN(parsed) ? value : parsed;
    }
    return value;
  };

  let schema = z
    .number({ error: `${label}: ingresá un número válido` })
    .min(min, minMessage || `${label} no puede ser menor a ${min}`)
    .max(max, `${label} fuera de rango`);
  if (integer) schema = schema.int(`${label} debe ser un número entero`);

  if (!required) {
    return z.preprocess((value) => {
      const parsed = emptyTo(value);
      return parsed === undefined ? 0 : parsed;
    }, schema);
  }
  return z.preprocess(emptyTo, schema);
};

const imageSchema = z
  .string()
  .trim()
  .max(500, 'La URL de la imagen es demasiado larga')
  .refine(isHttpUrl, 'Cada imagen debe ser una URL válida (http/https)');

export const propertyFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Ingresá un título de al menos 5 caracteres')
    .max(120, 'El título no puede superar 120 caracteres'),
  description: z
    .string()
    .trim()
    .min(20, 'Contá un poco más: al menos 20 caracteres')
    .max(2000, 'La descripción no puede superar 2000 caracteres'),
  operation: z.enum(OPERATION_VALUES, { error: 'Elegí una operación válida' }),
  propertyType: z.enum(PROPERTY_TYPE_VALUES, { error: 'Elegí un tipo de propiedad válido' }),
  currency: z.enum(CURRENCIES, { error: 'Elegí una moneda válida' }),
  price: numberField('Precio', { min: 1, minMessage: 'Ingresá un precio mayor a 0' }),
  expenses: numberField('Expensas', { required: false }),
  bedrooms: numberField('Dormitorios', { integer: true, max: 50 }),
  bathrooms: numberField('Baños', { integer: true, max: 50 }),
  parking: numberField('Cocheras', { integer: true, max: 50, required: false }),
  area: numberField('Superficie', { max: 100_000, required: false }),
  location: z
    .string()
    .trim()
    .min(3, 'Ingresá una ubicación de al menos 3 caracteres')
    .max(120, 'La ubicación no puede superar 120 caracteres'),
  address: z.string().trim().max(160, 'La dirección es demasiado larga'),
  whatsapp: z
    .string()
    .trim()
    .max(30, 'El WhatsApp es demasiado largo')
    .regex(/^[+\d\s().-]*$/, 'Ingresá un WhatsApp válido (solo números, +, espacios y guiones)'),
  amenities: z.array(z.enum(AMENITY_VALUES)),
  featured: z.boolean(),
  images: z.array(imageSchema).max(10, 'Podés agregar hasta 10 imágenes'),
});

export const STEP_FIELDS = {
  1: [
    'operation',
    'propertyType',
    'title',
    'location',
    'address',
    'whatsapp',
    'currency',
    'price',
    'expenses',
    'bedrooms',
    'bathrooms',
    'parking',
    'area',
    'amenities',
    'featured',
  ],
  2: ['images'],
  3: ['description'],
};

export const STEP_LABELS = {
  1: 'Lo básico',
  2: 'Fotos',
  3: 'Descripción y vista previa',
};

export const validatePropertyForm = (form) => {
  const result = propertyFormSchema.safeParse(form);
  if (result.success) return { success: true, data: result.data, errors: {} };

  const errors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!errors[key]) errors[key] = issue.message;
  }
  return { success: false, data: null, errors };
};

export const firstStepWithErrors = (errors = {}) => {
  for (const step of [1, 2, 3]) {
    if (STEP_FIELDS[step].some((field) => errors[field])) return step;
  }
  return 1;
};

export const toPropertyPayload = (data) => ({
  title: data.title.trim(),
  description: data.description.trim(),
  operation: data.operation,
  propertyType: data.propertyType,
  currency: data.currency,
  price: Number(data.price),
  expenses: Number(data.expenses) || 0,
  bedrooms: Number(data.bedrooms),
  bathrooms: Number(data.bathrooms),
  parking: Number(data.parking) || 0,
  area: Number(data.area) || 0,
  location: data.location.trim(),
  address: (data.address || '').trim(),
  whatsapp: (data.whatsapp || '').trim(),
  amenities: data.amenities,
  featured: Boolean(data.featured),
  images: data.images,
});

export const saveDraft = (form) => {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    return true;
  } catch {
    return false;
  }
};

export const loadDraft = () => {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const base = emptyPropertyForm();
    return {
      ...base,
      ...parsed,
      amenities: Array.isArray(parsed.amenities)
        ? parsed.amenities.filter((item) => AMENITY_VALUES.includes(item))
        : [],
      images: Array.isArray(parsed.images)
        ? parsed.images.filter((item) => typeof item === 'string')
        : [],
      featured: Boolean(parsed.featured),
    };
  } catch {
    return null;
  }
};

export const clearDraft = () => {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignorar errores de storage
  }
};
