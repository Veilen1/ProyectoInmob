import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * Verifica el Bearer token y recarga el usuario desde la base.
 * Recargar evita roles obsoletos y permite invalidar usuarios eliminados.
 */
export const auth = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    throw ApiError.unauthorized('Token de autorización ausente o mal formado');
  }

  const token = header.slice(7).trim();
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw ApiError.unauthorized('Token inválido o vencido');
  }

  const user = await User.findById(decoded.id).select('username email role phone bio');
  if (!user) {
    throw ApiError.unauthorized('La cuenta ya no existe');
  }

  req.user = {
    id: String(user._id),
    username: user.username,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    bio: user.bio || '',
  };
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) {
    return next(ApiError.forbidden('Tu rol no permite realizar esta acción'));
  }
  next();
};
