import { escapeRegex } from './escapeRegex.js';

/**
 * Construye el filtro de MongoDB a partir de los parámetros ya validados por zod.
 */
export const buildPropertyFilter = (query = {}) => {
  const filter = {};

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { title: regex },
      { location: regex },
      { address: regex },
      { description: regex },
    ];
  }

  if (query.operation) filter.operation = query.operation;
  if (query.propertyType) filter.propertyType = query.propertyType;
  if (query.currency) filter.currency = query.currency;

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {
      ...(query.minPrice !== undefined ? { $gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { $lte: query.maxPrice } : {}),
    };
  }

  if (query.bedrooms !== undefined) filter.bedrooms = { $gte: query.bedrooms };
  if (query.bathrooms !== undefined) filter.bathrooms = { $gte: query.bathrooms };
  if (query.amenities?.length) filter.amenities = { $all: query.amenities };
  if (typeof query.featured === 'boolean') filter.featured = query.featured;

  if (query.ids?.length) {
    filter._id = { $in: query.ids };
  }

  return filter;
};

export default buildPropertyFilter;
