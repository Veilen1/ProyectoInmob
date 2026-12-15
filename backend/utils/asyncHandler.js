/**
 * Envuelve handlers async para que cualquier rechazo llegue al errorHandler.
 * Evita try/catch repetidos en cada controller.
 */
export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

export default asyncHandler;
