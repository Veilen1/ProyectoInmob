import {
  AMENITY_LABELS,
  AMENITY_VALUES,
  OPERATION_LABELS,
  OPERATION_VALUES,
  PROPERTY_TYPE_LABELS,
  PROPERTY_TYPE_PLURAL,
  PROPERTY_TYPE_VALUES,
  SORT_OPTIONS,
  CURRENCIES,
} from './constants.js';
import { formatPrice } from './format.js';

export const DEFAULT_FILTERS = {
  search: '',
  operation: '',
  propertyType: '',
  currency: '',
  minPrice: '',
  maxPrice: '',
  bedrooms: '',
  bathrooms: '',
  amenities: [],
  featured: false,
  sort: '-createdAt',
};

const URL_KEYS = {
  search: 'busqueda',
  operation: 'operacion',
  propertyType: 'tipo',
  currency: 'moneda',
  minPrice: 'precioMin',
  maxPrice: 'precioMax',
  bedrooms: 'dormitorios',
  bathrooms: 'banos',
  amenities: 'amenities',
  featured: 'destacadas',
  sort: 'orden',
};
const PAGE_KEY = 'pagina';
const VALID_SORTS = SORT_OPTIONS.map((option) => option.value);
const INTEGER_PATTERN = /^\d+$/;

const toParams = (input) => {
  if (input instanceof URLSearchParams) return input;
  return new URLSearchParams(input || '');
};

const parseNonNegativeInt = (value) => {
  if (value === null || value === undefined) return '';
  const text = String(value).trim();
  if (!INTEGER_PATTERN.test(text)) return '';
  const number = Number(text);
  return Number.isSafeInteger(number) && number >= 0 ? String(number) : '';
};

export const filtersFromSearchParams = (input) => {
  const params = toParams(input);
  const operation = params.get(URL_KEYS.operation);
  const propertyType = params.get(URL_KEYS.propertyType);
  const currency = params.get(URL_KEYS.currency);
  const sort = params.get(URL_KEYS.sort);
  const amenities = (params.get(URL_KEYS.amenities) || '')
    .split(',')
    .map((item) => item.trim())
    .filter((item) => AMENITY_VALUES.includes(item));
  const featuredValue = params.get(URL_KEYS.featured);

  return {
    search: (params.get(URL_KEYS.search) || '').slice(0, 100),
    operation: OPERATION_VALUES.includes(operation) ? operation : '',
    propertyType: PROPERTY_TYPE_VALUES.includes(propertyType) ? propertyType : '',
    currency: CURRENCIES.includes(currency) ? currency : '',
    minPrice: parseNonNegativeInt(params.get(URL_KEYS.minPrice)),
    maxPrice: parseNonNegativeInt(params.get(URL_KEYS.maxPrice)),
    bedrooms: parseNonNegativeInt(params.get(URL_KEYS.bedrooms)),
    bathrooms: parseNonNegativeInt(params.get(URL_KEYS.bathrooms)),
    amenities: Array.from(new Set(amenities)),
    featured: featuredValue === '1' || featuredValue === 'true',
    sort: VALID_SORTS.includes(sort) ? sort : DEFAULT_FILTERS.sort,
  };
};

export const pageFromSearchParams = (input) => {
  const params = toParams(input);
  const value = Number(params.get(PAGE_KEY));
  return Number.isInteger(value) && value >= 1 ? value : 1;
};

export const filtersToSearchParams = (filters = DEFAULT_FILTERS, page = 1) => {
  const merged = { ...DEFAULT_FILTERS, ...filters };
  const params = new URLSearchParams();

  if (merged.search.trim()) params.set(URL_KEYS.search, merged.search.trim());
  if (OPERATION_VALUES.includes(merged.operation)) params.set(URL_KEYS.operation, merged.operation);
  if (PROPERTY_TYPE_VALUES.includes(merged.propertyType)) {
    params.set(URL_KEYS.propertyType, merged.propertyType);
  }
  if (CURRENCIES.includes(merged.currency)) params.set(URL_KEYS.currency, merged.currency);
  if (merged.minPrice !== '' && merged.minPrice !== undefined) {
    params.set(URL_KEYS.minPrice, String(merged.minPrice));
  }
  if (merged.maxPrice !== '' && merged.maxPrice !== undefined) {
    params.set(URL_KEYS.maxPrice, String(merged.maxPrice));
  }
  if (merged.bedrooms !== '' && merged.bedrooms !== undefined) {
    params.set(URL_KEYS.bedrooms, String(merged.bedrooms));
  }
  if (merged.bathrooms !== '' && merged.bathrooms !== undefined) {
    params.set(URL_KEYS.bathrooms, String(merged.bathrooms));
  }
  const amenities = Array.from(new Set(merged.amenities || [])).filter((item) =>
    AMENITY_VALUES.includes(item)
  );
  if (amenities.length) params.set(URL_KEYS.amenities, amenities.join(','));
  if (merged.featured) params.set(URL_KEYS.featured, '1');
  if (VALID_SORTS.includes(merged.sort) && merged.sort !== DEFAULT_FILTERS.sort) {
    params.set(URL_KEYS.sort, merged.sort);
  }
  if (Number.isInteger(page) && page > 1) params.set(PAGE_KEY, String(page));

  return params;
};

export const countActiveFilters = (filters = DEFAULT_FILTERS) => {
  let count = 0;
  if (filters.search?.trim()) count += 1;
  if (filters.operation) count += 1;
  if (filters.propertyType) count += 1;
  if (filters.currency) count += 1;
  if (filters.minPrice !== '' && filters.minPrice != null) count += 1;
  if (filters.maxPrice !== '' && filters.maxPrice != null) count += 1;
  if (filters.bedrooms !== '' && filters.bedrooms != null) count += 1;
  if (filters.bathrooms !== '' && filters.bathrooms != null) count += 1;
  count += (filters.amenities || []).length;
  if (filters.featured) count += 1;
  return count;
};

export const toApiParams = (filters = DEFAULT_FILTERS, { page = 1, limit = 12 } = {}) => {
  const merged = { ...DEFAULT_FILTERS, ...filters };
  const params = {
    page,
    limit,
    sort: VALID_SORTS.includes(merged.sort) ? merged.sort : DEFAULT_FILTERS.sort,
  };
  if (merged.search?.trim()) params.search = merged.search.trim();
  if (merged.operation) params.operation = merged.operation;
  if (merged.propertyType) params.propertyType = merged.propertyType;
  if (merged.currency) params.currency = merged.currency;
  if (merged.minPrice !== '' && merged.minPrice != null) params.minPrice = Number(merged.minPrice);
  if (merged.maxPrice !== '' && merged.maxPrice != null) params.maxPrice = Number(merged.maxPrice);
  if (merged.bedrooms !== '' && merged.bedrooms != null) params.bedrooms = Number(merged.bedrooms);
  if (merged.bathrooms !== '' && merged.bathrooms != null) {
    params.bathrooms = Number(merged.bathrooms);
  }
  if (merged.amenities?.length) params.amenities = merged.amenities.join(',');
  if (merged.featured) params.featured = 'true';
  return params;
};

export const buildActiveChips = (filters = DEFAULT_FILTERS) => {
  const chips = [];
  if (filters.search?.trim()) {
    chips.push({ key: 'search', label: `Búsqueda: “${filters.search.trim()}”`, patch: { search: '' } });
  }
  if (filters.operation) {
    chips.push({
      key: 'operation',
      label: `Operación: ${OPERATION_LABELS[filters.operation]}`,
      patch: { operation: '' },
    });
  }
  if (filters.propertyType) {
    chips.push({
      key: 'propertyType',
      label: `Tipo: ${PROPERTY_TYPE_LABELS[filters.propertyType]}`,
      patch: { propertyType: '' },
    });
  }
  if (filters.currency) {
    chips.push({
      key: 'currency',
      label: `Moneda: ${filters.currency}`,
      patch: { currency: '' },
    });
  }
  if (filters.minPrice !== '' || filters.maxPrice !== '') {
    const currency = filters.currency || 'USD';
    const from = filters.minPrice !== '' ? formatPrice(filters.minPrice, currency) : null;
    const to = filters.maxPrice !== '' ? formatPrice(filters.maxPrice, currency) : null;
    const label = from && to ? `Precio: ${from} a ${to}` : from ? `Desde ${from}` : `Hasta ${to}`;
    chips.push({ key: 'price', label, patch: { minPrice: '', maxPrice: '' } });
  }
  if (filters.bedrooms !== '') {
    chips.push({
      key: 'bedrooms',
      label: `${filters.bedrooms}+ dormitorios`,
      patch: { bedrooms: '' },
    });
  }
  if (filters.bathrooms !== '') {
    chips.push({
      key: 'bathrooms',
      label: `${filters.bathrooms}+ baños`,
      patch: { bathrooms: '' },
    });
  }
  for (const amenity of filters.amenities || []) {
    chips.push({
      key: `amenity-${amenity}`,
      label: `Con ${AMENITY_LABELS[amenity] || amenity}`,
      patch: { amenities: (filters.amenities || []).filter((item) => item !== amenity) },
    });
  }
  if (filters.featured) {
    chips.push({ key: 'featured', label: 'Solo destacadas', patch: { featured: false } });
  }
  return chips;
};

export const buildResultsHeading = (filters = DEFAULT_FILTERS) => {
  const base = filters.propertyType
    ? PROPERTY_TYPE_PLURAL[filters.propertyType]
    : 'Propiedades';
  const operation = filters.operation
    ? ` en ${OPERATION_LABELS[filters.operation].toLowerCase()}`
    : '';
  const search = filters.search?.trim() ? ` para “${filters.search.trim()}”` : '';
  return `${base}${operation}${search}`;
};
