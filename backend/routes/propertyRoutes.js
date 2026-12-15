import express from 'express';
import {
  getProperties,
  getMyProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
} from '../controllers/propertyController.js';
import { auth, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  propertyBodySchema,
  propertyQuerySchema,
  objectIdSchema,
} from '../validators/propertySchemas.js';

const router = express.Router();

router.get('/', validate({ query: propertyQuerySchema }), getProperties);

router.get(
  '/mine',
  auth,
  authorize('admin', 'inmobiliario'),
  getMyProperties
);

router.get('/:id', validate({ params: objectIdSchema }), getPropertyById);

router.post(
  '/',
  auth,
  authorize('admin', 'inmobiliario'),
  validate({ body: propertyBodySchema }),
  createProperty
);

router.put(
  '/:id',
  auth,
  authorize('admin', 'inmobiliario'),
  validate({ params: objectIdSchema, body: propertyBodySchema }),
  updateProperty
);

router.delete(
  '/:id',
  auth,
  authorize('admin', 'inmobiliario'),
  validate({ params: objectIdSchema }),
  deleteProperty
);

export default router;
