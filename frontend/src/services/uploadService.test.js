import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('../lib/api.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import api from '../lib/api.js';
import { uploadService } from './uploadService.js';

describe('uploadService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('obtiene el estado de configuración desde la API', async () => {
    api.get.mockResolvedValue({
      data: { configured: true, maxBytes: 8000000, allowedFormats: ['jpg'] },
    });
    const status = await uploadService.getStatus();
    expect(api.get).toHaveBeenCalledWith('/uploads/status');
    expect(status.configured).toBe(true);
  });

  it('sube una imagen a Cloudinary con la firma del backend', async () => {
    api.post.mockResolvedValue({
      data: {
        cloudName: 'demo-cloud',
        apiKey: '123',
        timestamp: 1700000000,
        signature: 'firma-valida',
        folder: 'atelier-inmobiliario/propiedades',
      },
    });
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ secure_url: 'https://res.cloudinary.com/demo-cloud/image/upload/foto.jpg' }),
    });
    const file = new File(['contenido'], 'foto.jpg', { type: 'image/jpeg' });

    const url = await uploadService.uploadImage(file, { fetchImpl });

    expect(api.post).toHaveBeenCalledWith('/uploads/signature');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [endpoint, options] = fetchImpl.mock.calls[0];
    expect(endpoint).toBe('https://api.cloudinary.com/v1_1/demo-cloud/image/upload');
    expect(options.method).toBe('POST');
    expect(options.body).toBeInstanceOf(FormData);
    expect(options.body.get('api_key')).toBe('123');
    expect(options.body.get('signature')).toBe('firma-valida');
    expect(options.body.get('folder')).toBe('atelier-inmobiliario/propiedades');
    expect(url).toBe('https://res.cloudinary.com/demo-cloud/image/upload/foto.jpg');
  });

  it('propaga un error claro si Cloudinary rechaza la subida', async () => {
    api.post.mockResolvedValue({
      data: {
        cloudName: 'demo-cloud',
        apiKey: '123',
        timestamp: 1700000000,
        signature: 'firma',
        folder: 'carpeta',
      },
    });
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: { message: 'Invalid signature' } }),
    });
    const file = new File(['x'], 'foto.jpg', { type: 'image/jpeg' });
    await expect(uploadService.uploadImage(file, { fetchImpl })).rejects.toThrow('Invalid signature');
  });

  it('rechaza archivos inválidos antes de pedir firma', async () => {
    const file = new File(['x'], 'doc.pdf', { type: 'application/pdf' });
    await expect(uploadService.uploadImage(file)).rejects.toThrow(/JPG, PNG o WebP/);
    expect(api.post).not.toHaveBeenCalled();
  });

  it('maneja errores de red contra Cloudinary', async () => {
    api.post.mockResolvedValue({
      data: {
        cloudName: 'demo-cloud',
        apiKey: '123',
        timestamp: 1,
        signature: 's',
        folder: 'f',
      },
    });
    const file = new File(['x'], 'foto.png', { type: 'image/png' });
    const fetchImpl = vi.fn().mockRejectedValue(new Error('offline'));
    await expect(uploadService.uploadImage(file, { fetchImpl })).rejects.toThrow(/conectar con Cloudinary/);
  });
});
