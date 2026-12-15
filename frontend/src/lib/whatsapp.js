export const buildWhatsAppUrl = (phone, { title = '', url = '' } = {}) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return null;

  const parts = ['Hola, me interesa la propiedad'];
  if (title) parts.push(`"${title}"`);
  parts.push('que vi en Atelier Inmobiliario');
  let message = parts.join(' ');
  if (url) message += `: ${url}`;

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};

export const buildMapsUrl = ({ address = '', location = '' } = {}) => {
  const query = [address, location].filter(Boolean).join(', ');
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
};
