# Estado final de la refactorización

> Fecha: 2026-12-15. Alcance: seguridad/dependencias, backend, frontend, UX/UI, tests, CI y cierre de bloqueantes de infraestructura.

## 1. Resultado verificado

| Verificación | Resultado |
|--------------|-----------|
| `npm --prefix backend run lint` | ✅ sin errores |
| `npm --prefix backend test` | ✅ 50/50 tests |
| `npm --prefix backend run test:coverage` | ✅ ~97 % líneas (controllers/services/utils/validators/middleware) |
| `npm --prefix frontend run lint` | ✅ sin errores |
| `npm --prefix frontend test` | ✅ 41/41 tests |
| `npm --prefix frontend run build` | ✅ build Vite 8 correcto |
| `npm run test:e2e` | ✅ 15/15 Playwright (Chromium desktop + Pixel 7), incluidos 4 tests de estados de carga con API demorada |
| `npm audit` backend / frontend / e2e | ✅ 0 vulnerabilidades |
| Dependabot alerts | ✅ 0 abiertas (218 cerradas como `fixed`) |
| Secret scanning | ✅ 0 alertas abiertas (alerta #1 resuelta como `revoked`) |
| GitHub Actions CI en `main` | ✅ Backend + Frontend + E2E en verde |
| MongoDB Atlas | ✅ credencial rotada, usuario dedicado `atelier_app`, usuario viejo `Veilen` eliminado |
| Cloudinary | ✅ cuenta gratuita creada vía GitHub SSO; subida firmada real probada (upload + cleanup OK) |
| Deploy frontend | ✅ `https://proyecto-inmob.vercel.app` (proyecto Vercel `proyecto-inmob`, root `frontend`) |
| Deploy backend | ✅ `https://atelier-inmob-api.vercel.app` (proyecto Vercel `atelier-inmob-api`, root `backend`) |
| Producción — API | ✅ `/api/health` → `{ status: "ok", db: "connected" }`; `/api/uploads/status` → `configured: true`; CORS con `https://proyecto-inmob.vercel.app` OK |
| Producción — smoke test E2E | ✅ Home con 3 propiedades destacadas; login `sofia@atelier.test`; publicación con **subida real a Cloudinary**; detalle con imagen `res.cloudinary.com/u9lewemd/...`; eliminación y verificación de 404; asset de prueba borrado de Cloudinary |

## 2. Qué se corrigió

### Seguridad y dependencias
- **206 alertas abiertas de Dependabot** provenían de lockfiles viejos y dependencias de backend instaladas en el frontend. Se actualizaron todas las dependencias a versiones estables actuales, se regeneraron lockfiles y `npm audit` quedó en **0 vulnerabilidades** en backend, frontend y e2e.
- **Secretos**: se eliminaron del working tree y del historial de Git `backend/.env.vercel.local`, `backend/.env`, `frontend/.env`, `.vercel/`, `_index.ts.bak` y `bun.lockb`; se purgó el historial con `git-filter-repo` + force-push (backup local en `Temp/opencode/ProyectoInmob-backup-pre-purge.bundle`). Se amplió `.gitignore`. Se generó un `JWT_SECRET` nuevo solo en `backend/.env` local (ignorado).
- **GitHub**: Dependabot alerts/security updates, secret scanning y push protection activos; Dependabot semanal agrupado (`.github/dependabot.yml`); CI con lint, tests, coverage, build, audit y E2E (`.github/workflows/ci.yml`). El PR agrupado de GitHub Actions se mergeó (PR #2).
- **Código**: registro público fuerza `invitado`; respuestas sin hash de contraseña; email del anunciante oculto en catálogo/detalle; CORS por allowlist; rate limit; validación Zod; Helmet; `trust proxy`; errores normalizados; búsqueda con regex escapada; carga de usuario en cada request autenticada.

### Bloqueantes de infraestructura ejecutados

**MongoDB Atlas (rotación de credenciales):**
- Se creó el usuario dedicado `atelier_app` con rol `readWriteAnyDatabase@admin` (el selector de Atlas solo ofrece roles amplios; ya no es `atlasAdmin`).
- Se eliminó el usuario viejo `Veilen` (`atlasAdmin`), que era el de las credenciales filtradas. La credencial expuesta quedó completamente invalidada.
- Se actualizó `MONGO_URI` en `backend/.env` al cluster actual `db.kxitztu.mongodb.net/realestate`. Se verificó conexión real y se ejecutó el seeder contra Atlas: **4 usuarios demo + 12 propiedades** publicadas (más los datos previos que existían en la base).
- La alerta de Secret Scanning #1 se resolvió como **`revoked`** con nota de la rotación.

**Cloudinary (subida real de imágenes):**
- Se creó una cuenta gratuita de Cloudinary vía GitHub SSO.
- Credenciales cargadas en `backend/.env` (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`).
- Se probó el flujo real completo: firma desde `cloudinaryService` → upload multipart a Cloudinary → `secure_url` devuelta → destrucción del asset de prueba. **Upload OK**.
- Las mismas variables están preparadas para importar en el proyecto backend de Vercel.

**Vercel (deploy completo):**
- **Frontend:** proyecto `proyecto-inmob` (root `frontend`) deployado en `https://proyecto-inmob.vercel.app`. Se configuró `VITE_API_URL=https://atelier-inmob-api.vercel.app/api` (Production), se eliminaron del proyecto las variables sensibles que estaban de más (`JWT_SECRET`, `MONGO_URI`) y se redeployó con el nuevo entorno.
- **Backend:** proyecto `atelier-inmob-api` (root `backend`, preset Express) creado tras completar la verificación de identidad de Vercel, con las 8 variables importadas (`MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CORS_ORIGINS=https://proyecto-inmob.vercel.app,https://www.proyecto-inmob.vercel.app`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`). Primer deploy en producción exitoso (27 s).
- **Verificación en producción:** `https://atelier-inmob-api.vercel.app/api/health` OK con `db: connected`; catálogo con 14 propiedades (12 demo + 2 previas); login demo; alta de propiedad con subida real a Cloudinary desde el wizard; detalle con imagen servida por Cloudinary; eliminación y 404 posterior. El asset de prueba se destruyó de Cloudinary.
- Nota: el nombre `proyecto-inmob-api` estaba tomado en Vercel (error "already exists"), por eso el backend quedó como `atelier-inmob-api` y `VITE_API_URL` apunta a esa URL.

### Funcionalidad
- Backend único (`app.js`) compartido por `server.js`, `api/index.js` y `api/[...path].js` (Vercel), con `GET/POST/PUT/DELETE`, `GET /mine`, `PATCH /auth/me`, uploads y health check.
- Seeder ESM idempotente; `npm run dev:backend` levanta API + MongoDB en memoria + seed sin configurar nada.
- Portal completo: home con buscador, catálogo con filtros server-side en URL, detalle con galería/lightbox/WhatsApp/Google Maps/similares, favoritos, auth, perfil editable con cambio de contraseña, panel “Mis propiedades”, wizard de publicación en 3 pasos con borrador local y subida firmada a Cloudinary (con fallback por URL).
- Roles y permisos implementados en backend y UI; panel de admin para usuarios no incluido (los roles se gestionan en DB/seeder).

### UX/UI (híbrido editorial + portal)
- Investigación de competidores y biblioteca local de Feima Design en `docs/ux-research.md`.
- Paleta papel/tinta/terracota/oliva/dorado, tipografías Fraunces + Instrument Sans, wordmark y sello circular, hero asimétrico, tarjetas 4:3 sin carrusel, sidebar sticky de filtros, bottom sheet mobile con CTA sticky, chips removibles, skeletons, estados vacío/error con reintento, toasts, diálogos accesibles, foco visible, `prefers-reduced-motion`.
- **Estados de carga (para deploy real):** loader de arranque inline en `index.html`, `LoadingScreen` editorial para chunks lazy y verificación de sesión, barra de progreso superior `RouteProgress`, `LoadingBar` + skeletons en home/catálogo/detalle/favoritos/panel/edición, indicador “Actualizando resultados…” durante el debounce de filtros/paginación, y `LoadingOverlay` en login, registro, publicación/edición y perfil.

## 3. Cierre de Dependabot y Secret Scanning

- **Dependabot:** 0 alertas abiertas (218 `fixed`) tras el push de lockfiles limpios. Configuración semanal agrupada para reducir correos; security updates inmediatos. PR de GitHub Actions (v7) mergeado (PR #2).
- **Secret Scanning:** alerta #1 (`MongoDB Atlas Database URI with credentials`, commit viejo `8421ef1` de `backend/.env.vercel.local`) resuelta como **`revoked`**. El usuario de Atlas al que referenciaba fue eliminado y la contraseña ya no existe. Opcional: pedir a GitHub Support que purgue vistas cacheadas del PR #1 cerrado.

## 4. Pendientes (nada bloqueante)

- **Opcional / higiene:** en el proyecto frontend de Vercel pueden quedar `NODE_ENV` y `PORT` viejos (no son secretos y no afectan el build); se pueden borrar desde Settings → Environment Variables.
- **Recomendado:** activar backups en Atlas (hoy figura *Backups Inactive*), revisar la allowlist de IPs (`0.0.0.0/0` está permitido para Vercel) y branch protection en `main` exigiendo CI.
- **Opcional:** pedir a GitHub Support que purgue las vistas cacheadas del PR #1 cerrado; la alerta ya está `resolved`/`revoked` y la credencial vieja no existe.
- **Producto (roadmap):** panel de administración de usuarios/roles, recuperación de contraseña/verificación de email, favoritos por usuario en DB, soft delete, SEO avanzado (sitemap/JSON-LD/OG por propiedad), cookies httpOnly + refresh, observabilidad (Sentry/uptime), i18n y TypeScript incremental.

## 5. Notas técnicas

- `JWT_SECRET` debe tener ≥ 32 caracteres; `assertEnv()` falla rápido si falta.
- `GET /api/health` no consume rate limit y sirve para monitoreo/uptime checks.
- Límite de subida: 8 MB por imagen, hasta 10 imágenes, JPG/PNG/WebP; la firma se genera en `POST /api/uploads/signature` y el secreto de Cloudinary nunca llega al navegador.
- Los tests E2E usan `backend/scripts/dev-demo.js` (MongoDB en memoria) en puertos dedicados (3100/5199) y no tocan datos reales de Atlas.
- Lockfiles: `backend/package-lock.json`, `frontend/package-lock.json`, `e2e/package-lock.json`. El `package.json` raíz solo contiene scripts (sin dependencias).
- El backend local en `backend/.env` ya apunta al Atlas rotado y a Cloudinary; si tenés `npm run dev:backend` corriendo de antes, reinicialo para tomar las variables nuevas.
