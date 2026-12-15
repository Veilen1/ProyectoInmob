const numberFormatter = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 });

export const formatNumber = (value) => numberFormatter.format(Number(value) || 0);

export const formatPrice = (price, currency = 'USD') => {
  const amount = formatNumber(price);
  return currency === 'ARS' ? `$ ${amount}` : `USD ${amount}`;
};

export const formatArea = (area) => `${formatNumber(area)} m²`;

export const formatExpenses = (expenses, currency = 'ARS') =>
  `${formatPrice(expenses, currency)} expensas`;

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const formatRelativeDate = (isoDate, now = new Date()) => {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  const diffDays = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (diffDays <= 0) return 'Publicado hoy';
  if (diffDays === 1) return 'Publicado ayer';
  if (diffDays < 7) return `Publicado hace ${diffDays} días`;
  if (diffDays < 30) {
    const weeks = Math.floor(diffDays / 7);
    return `Publicado hace ${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`;
  }
  return `Publicado el ${new Intl.DateTimeFormat('es-AR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)}`;
};

export const getInitials = (name = '') => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'A';
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
};

export const buildSpecs = (property) => {
  const specs = [];
  if (property.bedrooms > 0) specs.push(`${property.bedrooms} dorm.`);
  if (property.bathrooms > 0) specs.push(`${property.bathrooms} baños`);
  if (property.parking > 0) {
    specs.push(`${property.parking} ${property.parking === 1 ? 'cochera' : 'cocheras'}`);
  }
  if (property.area > 0) specs.push(formatArea(property.area));
  if (specs.length === 0) specs.push(property.location || 'Consultar superficie');
  return specs;
};

/**
 * Optimiza URLs de Unsplash y Cloudinary para el ancho solicitado sin romper otras URLs.
 */
export const buildImageSrc = (url, width = 800) => {
  if (!url) return '';
  try {
    const parsed = new URL(url);
    if (parsed.hostname === 'images.unsplash.com') {
      parsed.searchParams.set('w', String(width));
      parsed.searchParams.set('q', '80');
      parsed.searchParams.set('auto', 'format');
      parsed.searchParams.set('fit', 'crop');
      return parsed.toString();
    }
    if (parsed.hostname === 'res.cloudinary.com' && parsed.pathname.includes('/upload/')) {
      if (!parsed.pathname.includes('/upload/f_auto')) {
        parsed.pathname = parsed.pathname.replace(
          '/upload/',
          `/upload/f_auto,q_auto,c_fill,w_${width}/`
        );
      }
      return parsed.toString();
    }
  } catch {
    return url;
  }
  return url;
};
