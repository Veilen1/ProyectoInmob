import { ApiError } from '../utils/ApiError.js';

/**
 * Valida body/query/params con esquemas zod y guarda los valores normalizados
 * en req.validated (no muta req.query, que en Express 5 es un getter).
 */
export const validate = (schemas) => (req, res, next) => {
  try {
    const validated = {};
    if (schemas.body) validated.body = schemas.body.parse(req.body ?? {});
    if (schemas.query) validated.query = schemas.query.parse(req.query ?? {});
    if (schemas.params) validated.params = schemas.params.parse(req.params ?? {});
    req.validated = validated;
    next();
  } catch (error) {
    if (error?.name === 'ZodError' || Array.isArray(error?.issues)) {
      const details = (error.issues || []).map((issue) => ({
        path: (issue.path || []).join('.'),
        message: issue.message,
      }));
      return next(ApiError.badRequest('Datos inválidos', details));
    }
    next(error);
  }
};

export default validate;
