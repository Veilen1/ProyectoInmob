/**
 * DTO público del usuario autenticado (perfil propio).
 * Nunca expone el hash de la contraseña ni campos internos de Mongoose.
 */
export const serializeUser = (user) => ({
  id: String(user._id ?? user.id),
  username: user.username,
  email: user.email,
  role: user.role,
  phone: user.phone || '',
  bio: user.bio || '',
});

/**
 * DTO público reducido del anunciante que se incluye dentro de una propiedad.
 * No expone el email para evitar spam y fuga de datos personales.
 */
export const serializePublicUser = (user) => {
  if (!user) return null;
  if (typeof user === 'string') return { _id: user, username: '', phone: '' };
  return {
    _id: String(user._id ?? user.id),
    username: user.username || '',
    phone: user.phone || '',
  };
};

export const serializeProperty = (property) => {
  const doc = typeof property.toObject === 'function' ? property.toObject() : property;
  return {
    _id: String(doc._id),
    title: doc.title,
    description: doc.description,
    operation: doc.operation || 'venta',
    propertyType: doc.propertyType || 'departamento',
    currency: doc.currency || 'USD',
    price: doc.price,
    expenses: doc.expenses ?? 0,
    bedrooms: doc.bedrooms,
    bathrooms: doc.bathrooms,
    parking: doc.parking ?? 0,
    area: doc.area ?? 0,
    location: doc.location,
    address: doc.address || '',
    whatsapp: doc.whatsapp || '',
    amenities: doc.amenities || [],
    featured: Boolean(doc.featured),
    images: doc.images ?? [],
    user: serializePublicUser(doc.user),
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
};
