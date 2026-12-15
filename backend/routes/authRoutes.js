import express from 'express';
import {
  loginUser,
  registerUser,
  getMe,
  updateMe,
  logoutUser,
} from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../validators/authSchemas.js';

const router = express.Router();

router.post('/register', validate({ body: registerSchema }), registerUser);
router.post('/login', validate({ body: loginSchema }), loginUser);
router.get('/me', auth, getMe);
router.patch('/me', auth, validate({ body: updateProfileSchema }), updateMe);
router.post('/logout', logoutUser);

export default router;
