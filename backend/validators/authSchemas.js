import { z } from 'zod';

const emailField = z
  .string({ error: 'El email es obligatorio' })
  .trim()
  .toLowerCase()
  .pipe(z.email('Email inválido'));

const usernameField = z
  .string({ error: 'El nombre de usuario es obligatorio' })
  .trim()
  .min(3, 'El nombre de usuario debe tener al menos 3 caracteres')
  .max(40, 'El nombre de usuario no puede superar 40 caracteres');

const passwordField = z
  .string({ error: 'La contraseña es obligatoria' })
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .max(72, 'La contraseña no puede superar 72 caracteres');

export const registerSchema = z.object({
  username: usernameField,
  email: emailField,
  password: passwordField,
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ error: 'La contraseña es obligatoria' }).min(1, 'La contraseña es obligatoria'),
});

export const updateProfileSchema = z
  .object({
    username: usernameField.optional(),
    phone: z
      .string()
      .trim()
      .max(30, 'El teléfono no puede superar 30 caracteres')
      .regex(/^[+\d\s().-]*$/, 'Teléfono inválido')
      .optional(),
    bio: z.string().trim().max(280, 'La bio no puede superar 280 caracteres').optional(),
    currentPassword: z.string().max(72).optional(),
    newPassword: passwordField.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword && !data.currentPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['currentPassword'],
        message: 'Ingresá tu contraseña actual para cambiarla',
      });
    }
    if (data.currentPassword && !data.newPassword) {
      ctx.addIssue({
        code: 'custom',
        path: ['newPassword'],
        message: 'Ingresá la nueva contraseña',
      });
    }
  });
