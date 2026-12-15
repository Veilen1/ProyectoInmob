import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeUser } from '../utils/serializers.js';
import { env } from '../config/env.js';

export const registerUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.validated.body;

  const existing = await User.findOne({ $or: [{ email }, { username }] });
  if (existing) {
    throw ApiError.badRequest(
      existing.email === email
        ? 'El email ya está registrado'
        : 'El nombre de usuario ya existe'
    );
  }

  // El rol público SIEMPRE es invitado. Nunca se toma del body.
  const user = await User.create({ username, email, password, role: 'invitado' });

  res.status(201).json({
    message: 'Usuario registrado correctamente',
    user: serializeUser(user),
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.validated.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw ApiError.unauthorized('Email o contraseña incorrectos');
  }

  const isValid = await user.comparePassword(password);
  if (!isValid) {
    throw ApiError.unauthorized('Email o contraseña incorrectos');
  }

  const token = jwt.sign(
    { id: String(user._id), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: env.jwtExpiresIn }
  );

  res.json({ token, user: serializeUser(user) });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});

export const updateMe = asyncHandler(async (req, res) => {
  const { username, phone, bio, currentPassword, newPassword } = req.validated.body;

  const user = await User.findById(req.user.id).select('+password');
  if (!user) throw ApiError.notFound('Usuario no encontrado');

  if (username && username !== user.username) {
    const taken = await User.findOne({ username, _id: { $ne: user._id } });
    if (taken) throw ApiError.badRequest('El nombre de usuario ya existe');
    user.username = username;
  }

  if (phone !== undefined) user.phone = phone;
  if (bio !== undefined) user.bio = bio;

  if (newPassword) {
    const matches = await user.comparePassword(currentPassword);
    if (!matches) {
      throw ApiError.badRequest('La contraseña actual no es correcta', [
        { path: 'currentPassword', message: 'La contraseña actual no es correcta' },
      ]);
    }
    user.password = newPassword;
  }

  await user.save();

  res.json({ message: 'Perfil actualizado', user: serializeUser(user) });
});

export const logoutUser = asyncHandler(async (_req, res) => {
  // JWT stateless: el cliente elimina el token.
  res.json({ message: 'Sesión cerrada' });
});
