import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

export const notFound = (req, _res, next) => {
  next(ApiError.notFound(`Ruta no encontrada: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (error, _req, res, next) => {
  if (res.headersSent) return next(error);

  let status = error.statusCode || 500;
  let code = error.code || 'INTERNAL_ERROR';
  let message = error.message || 'Error interno del servidor';
  let details = error.details;

  // JSON mal formado o cuerpo demasiado grande (express.json)
  if (error.type === 'entity.parse.failed') {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'El cuerpo de la solicitud no es un JSON válido';
  } else if (error.type === 'entity.too.large') {
    status = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'El cuerpo de la solicitud es demasiado grande';
  }

  // Duplicados de Mongo (email/username)
  if (error.code === 11000) {
    status = 400;
    code = 'VALIDATION_ERROR';
    const field = Object.keys(error.keyValue || {})[0] || 'campo';
    const labels = { email: 'El email ya está registrado', username: 'El nombre de usuario ya existe' };
    message = labels[field] || `Ya existe un registro con ese ${field}`;
    details = undefined;
  }

  // Errores de validación de Mongoose
  if (error.name === 'ValidationError') {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = 'Datos inválidos';
    details = Object.values(error.errors).map((e) => ({
      path: e.path,
      message: e.message,
    }));
  }

  // ObjectId mal formado u otro cast
  if (error.name === 'CastError') {
    status = 400;
    code = 'VALIDATION_ERROR';
    message = `Valor inválido para ${error.path}`;
  }

  // Errores de JWT que pudieran escapar del middleware
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    status = 401;
    code = 'UNAUTHORIZED';
    message = 'Token inválido o vencido';
  }

  if (status >= 500) {
    if (!env.isTest) console.error('[error]', error);
    if (env.isProduction) {
      message = 'Error interno del servidor';
      details = undefined;
    }
  }

  res.status(status).json({
    error: message,
    code,
    ...(details ? { details } : {}),
  });
};
