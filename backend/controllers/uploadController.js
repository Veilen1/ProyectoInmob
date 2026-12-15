import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import {
  createUploadSignature,
  getUploadStatus,
  isCloudinaryConfigured,
} from '../services/cloudinaryService.js';

export const getUploadConfig = asyncHandler(async (_req, res) => {
  res.json(getUploadStatus());
});

export const createSignature = asyncHandler(async (_req, res) => {
  if (!isCloudinaryConfigured()) {
    throw ApiError.serviceUnavailable(
      'La subida de imágenes no está configurada. Podés agregar imágenes por URL o configurar Cloudinary.',
      'UPLOAD_NOT_CONFIGURED'
    );
  }
  res.json(createUploadSignature());
});
