export class ApiError extends Error {
  constructor(statusCode, message, code = 'ERROR', details) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(message = 'Solicitud inválida', details) {
    return new ApiError(400, message, 'VALIDATION_ERROR', details);
  }

  static unauthorized(message = 'No autenticado') {
    return new ApiError(401, message, 'UNAUTHORIZED');
  }

  static forbidden(message = 'No tenés permiso para realizar esta acción') {
    return new ApiError(403, message, 'FORBIDDEN');
  }

  static notFound(message = 'Recurso no encontrado') {
    return new ApiError(404, message, 'NOT_FOUND');
  }

  static serviceUnavailable(message = 'Servicio no disponible', code = 'SERVICE_UNAVAILABLE') {
    return new ApiError(503, message, code);
  }
}

export default ApiError;
