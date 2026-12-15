# Seguridad

> **Estado al 2026-12-15 (actualizado):** historial purgado con `git-filter-repo` + force-push; `.env*` eliminados del repo y del historial; **Atlas rotado** (usuario viejo `Veilen` eliminado, nuevo usuario dedicado `atelier_app`, `MONGO_URI` actualizado y base seedeada); **Cloudinary** configurado y upload firmado probado; alerta de **Secret Scanning #1 resuelta como `revoked`**; Dependabot alerts/security updates, secret scanning y push protection activos; CI con `npm audit`; 0 vulnerabilidades. **Pendiente:** crear el proyecto backend en Vercel (requiere verificación de identidad del dueño), importar las variables preparadas y redeployar el frontend. Ver `docs/08-estado-final.md`.

## 1. Incidente: secretos versionados

### Qué pasó

El repositorio contiene (y contiene en su historial) credenciales reales:

- `MONGO_URI` de MongoDB Atlas con usuario y contraseña.
- `JWT_SECRET` reutilizado en backend y frontend.
- `VERCEL_OIDC_TOKEN` en `backend/.env.vercel.local`.
- `backend/.env` y `frontend/.env` en el working tree.

Aunque algunos archivos se eliminaron del HEAD, **siguen en commits anteriores**. Eliminarlos del último commit no los borra del historial.

### Acciones obligatorias (en orden)

1. **Rotar la contraseña de MongoDB Atlas**
   - Atlas → Database Access → editar usuario → *Edit Password* → generar una nueva.
   - Crear un usuario dedicado con rol `readWrite` solo sobre la base del proyecto (no `Atlas admin`).
   - Configurar *Network Access* con IP allowlist (Vercel requiere `0.0.0.0/0` o Private Endpoint; en plan gratuito documentar el riesgo).
2. **Rotar `JWT_SECRET`**
   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```
   Guardarlo únicamente en el panel de Vercel y en `.env` local (ignorado).
   Al rotarlo, **todos los tokens emitidos dejan de ser válidos** (efecto deseado).
3. **Revocar el token OIDC de Vercel**
   - Vercel → Account Settings → Tokens / OIDC → revocar el token expuesto.
   - Regenerar solo si se usa `vercel env pull`; nunca versionar `.vercel/`.
4. **Sacar artefactos del repositorio**
   ```bash
   git rm --cached backend/.env.vercel.local
   git rm --cached -r backend/.vercel
   git rm --cached backend/_index.ts.bak backend/bun.lockb frontend/bun.lockb
   ```
   (En esta iteración ya se eliminaron del working tree y se amplió `.gitignore`.)
5. **Purgar el historial** (coordinar con todos los clones):
   ```bash
   pip install git-filter-repo
   git filter-repo --path backend/.env --path backend/.env.vercel.local --path frontend/.env --invert-paths
   git push --force --all
   git push --force --tags
   ```
   Alternativa con BFG:
   ```bash
   bfg --delete-files .env
   bfg --delete-files .env.vercel.local
   git reflog expire --expire=now --all && git gc --prune=now --aggressive
   ```
6. Avisar a colaboradores que deben **reclonar** (los hashes cambian).
7. Activar **secret scanning** y *push protection* en GitHub.

### Prevención

- `.gitignore` completo (env, `.vercel`, build, logs, OS, editor).
- `.env.example` como única plantilla versionada.
- Nunca prefijar secretos con `VITE_`: todo lo que empieza con `VITE_` se incluye en el bundle público.
- Revisión pre-commit: `git diff --cached | grep -iE "secret|password|mongodb\+srv|token"`.
- Opcional: `gitleaks` en CI.

---

## 2. Autenticación y autorización

| Control | Implementación |
|---------|----------------|
| Hash de contraseñas | `bcryptjs`, 10 rondas, `select: false` en el esquema |
| Fuerza de contraseña | 8–72 caracteres (validado con zod) |
| Emisión de token | `jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '7d' })` (configurable con `JWT_EXPIRES_IN`) |
| Verificación | Middleware `auth` valida `Bearer`, firma y expiración, y recarga el usuario desde MongoDB (rol vigente; cuentas eliminadas quedan invalidadas) |
| Roles | `admin`, `inmobiliario`, `invitado` |
| Registro público | **Siempre** `invitado` (Zod descarta `role` y el controller lo fuerza) |
| Cambio de contraseña | Requiere `currentPassword` válido en `PATCH /api/auth/me` |
| Autorización por recurso | `property.user === req.user.id` o `role === 'admin'` |
| Respuestas | Nunca incluyen `password`; el email del anunciante no se expone en catálogo/detalle (solo username y teléfono) |
| Uploads | Firma temporal en backend (solo admin/inmobiliario); el API Secret de Cloudinary nunca sale al cliente |

### Deuda asumida

- El token se guarda en `localStorage` (riesgo XSS). Mitigado con `helmet`, sin `dangerouslySetInnerHTML` y sanitización de entradas. La solución definitiva (cookies `httpOnly` + refresh + CSRF) está en Fase 5.
- No hay verificación de email ni recuperación de contraseña. Documentado en el roadmap.

---

## 3. Superficie HTTP

- `helmet()` con CSP desactivada en API JSON (no sirve HTML) pero resto de headers activo; `x-powered-by` desactivado.
- CORS por allowlist (`CORS_ORIGINS`), sin `*` con credenciales.
- Body JSON limitado a `100kb` (413 si se excede; 400 si el JSON es inválido).
- `express-rate-limit`: 300 req/15 min global (configurable), 10 intentos fallidos/15 min en auth (configurable). `/api/health` excluido del límite.
- `trust proxy` para IP real detrás de Vercel.
- 404 y error handler centralizados: no se filtran stacks ni mensajes de Mongo en producción.
- `mongoose.set('strictQuery', true)`; los updates asignan solo campos validados por Zod y llaman `save()` (validadores activos).
- Búsqueda con regex **escapada** para evitar ReDoS/inyección de patrones.
- `zod` valida y normaliza (trim, lower-case de email, coerción de números); `req.validated` evita mutar `req.query` (getter en Express 5).
- Dependencias: lockfiles regenerados, `npm audit` = 0 en backend/frontend/e2e, CI con `npm audit --audit-level=high`; Dependabot semanal agrupado.

---

## 4. Datos

- No se almacenan tarjetas ni datos sensibles.
- Las imágenes se referencian por URL; validar que sean `http(s)` evita `javascript:`/`file:`.
- Pendiente: moderación de contenido y límite de imágenes por propiedad (ya limitado a 10 URLs en API; subida real en Fase 4).
- Backups de Atlas: activar point-in-time si el plan lo permite; si no, `mongodump` programado.

---

## 5. Checklist de revisión periódica

- [ ] `npm audit --omit=dev` sin vulnerabilidades altas.
- [ ] Dependencias actualizadas (Dependabot).
- [ ] Secretos solo en gestores de secretos.
- [ ] Revisar logs de acceso anómalos en Vercel/Atlas.
- [ ] Probar que un token vencido devuelve 401 y el frontend redirige a login.
- [ ] Verificar que un `invitado` recibe 403 al intentar crear/editar/eliminar.
- [ ] Verificar que un `inmobiliario` no puede editar propiedades ajenas.
