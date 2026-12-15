import { v2 as cloudinary } from 'cloudinary';
import { env } from '../config/env.js';

export const getCloudinaryConfig = () => {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  return {
    cloudName,
    apiKey,
    apiSecret,
    configured: Boolean(cloudName && apiKey && apiSecret),
  };
};

export const isCloudinaryConfigured = () => getCloudinaryConfig().configured;

/**
 * Genera una firma para que el frontend suba la imagen directamente a Cloudinary.
 * El API secret nunca sale del backend.
 */
export const createUploadSignature = ({
  folder = env.cloudinaryFolder,
  timestamp = Math.round(Date.now() / 1000),
  config = getCloudinaryConfig(),
} = {}) => {
  if (!config.configured) {
    throw new Error('Cloudinary no está configurado');
  }

  const paramsToSign = { folder, timestamp };
  const signature = cloudinary.utils.api_sign_request(paramsToSign, config.apiSecret);

  return {
    provider: 'cloudinary',
    cloudName: config.cloudName,
    apiKey: config.apiKey,
    timestamp,
    signature,
    folder,
    maxBytes: env.uploadMaxBytes,
    allowedFormats: env.uploadAllowedFormats,
  };
};

export const getUploadStatus = () => ({
  configured: isCloudinaryConfigured(),
  provider: 'cloudinary',
  folder: env.cloudinaryFolder,
  maxBytes: env.uploadMaxBytes,
  allowedFormats: env.uploadAllowedFormats,
});
