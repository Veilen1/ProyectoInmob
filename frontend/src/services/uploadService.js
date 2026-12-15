import api from '../lib/api.js';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const DEFAULT_MAX_UPLOAD_BYTES = 8 * 1024 * 1024;

export const validateImageFile = (file, { maxBytes = DEFAULT_MAX_UPLOAD_BYTES } = {}) => {
  if (!file) return 'No se seleccionó ningún archivo.';
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `“${file.name}” no es una imagen válida. Usá JPG, PNG o WebP.`;
  }
  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return `“${file.name}” supera el límite de ${limitMb} MB.`;
  }
  return null;
};

export const uploadService = {
  async getStatus() {
    const { data } = await api.get('/uploads/status');
    return data;
  },

  async getSignature() {
    const { data } = await api.post('/uploads/signature');
    return data;
  },

  /**
   * Sube una imagen directamente a Cloudinary usando la firma del backend.
   * Devuelve la URL segura (https) de la imagen subida.
   */
  async uploadImage(file, { fetchImpl = fetch } = {}) {
    const validationError = validateImageFile(file);
    if (validationError) throw new Error(validationError);

    const signature = await uploadService.getSignature();
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', signature.apiKey);
    formData.append('timestamp', String(signature.timestamp));
    formData.append('signature', signature.signature);
    formData.append('folder', signature.folder);

    let response;
    try {
      response = await fetchImpl(
        `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );
    } catch {
      throw new Error('No pudimos conectar con Cloudinary. Revisá tu conexión e intentá de nuevo.');
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.secure_url) {
      const detail = data?.error?.message || 'No pudimos subir la imagen. Intentá de nuevo.';
      throw new Error(detail);
    }
    return data.secure_url;
  },
};

export default uploadService;
