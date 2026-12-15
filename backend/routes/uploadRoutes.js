import express from 'express';
import { auth, authorize } from '../middleware/auth.js';
import { createSignature, getUploadConfig } from '../controllers/uploadController.js';

const router = express.Router();

router.get('/status', getUploadConfig);
router.post('/signature', auth, authorize('admin', 'inmobiliario'), createSignature);

export default router;
