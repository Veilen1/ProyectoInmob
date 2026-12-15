export const getErrorMessage = (error, fallback = 'Ocurrió un error. Probá de nuevo.') => {
  if (!error) return fallback;
  if (error.code === 'ERR_CANCELED') return '';
  if (error.code === 'ERR_NETWORK' || (error.isAxiosError && !error.response)) {
    return 'No pudimos conectarnos con el servidor. Revisá tu conexión y probá de nuevo.';
  }
  const status = error.response?.status;
  if (status === 429) {
    return 'Hiciste demasiados intentos. Esperá unos minutos y probá de nuevo.';
  }
  const data = error.response?.data;
  if (data?.error) return data.error;
  if (error.message) return error.message;
  return fallback;
};

export const getErrorDetails = (error) => {
  const details = error?.response?.data?.details;
  if (!Array.isArray(details)) return {};
  const map = {};
  for (const detail of details) {
    if (!detail?.path) continue;
    const key = String(detail.path).split('.')[0];
    if (!map[key]) map[key] = detail.message;
  }
  return map;
};

export const isNotFoundError = (error) => error?.response?.status === 404;
export const isForbiddenError = (error) => error?.response?.status === 403;
export const isCanceledError = (error) =>
  error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError' || error?.name === 'AbortError';
