# Estado final de la refactorización

> Fecha: 2026-12-15. Alcance: seguridad/dependencias, backend, frontend, UX/UI, tests y CI.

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
| `gh api .../dependabot/alerts?state=open` | ✅ 0 alertas abiertas (218 cerradas como `fixed`) |
| GitHub Actions CI en `main` | ✅ Backend + Frontend + E2E en verde (run `49651142748`) |
| GitHub security settings | ✅ Dependabot alerts + security updates, secret scanning y push protection activos |

## 2. Qué se corrigió

### Seguridad y dependencias
- **206 alertas abiertas de Dependabot** (críticas, altas, medias y bajas) provenían de lockfiles viejos y de dependencias de backend instaladas en el frontend (`mongoose@5`, `express`, `morgan`, `cors`, `dotenv`, `vite-plugin-html`, `react-slick`, etc.) y de versiones sin parche de `mongoose`, `mongodb`, `axios`, `react-router`, `vite`, `tar`, `cross-spawn`, `postcss`, etc.
- Se reescribieron `backend/package.json` y `frontend/package.json` con las últimas versiones estables (Express 5.3, Mongoose 9.13, Zod 4.6, React 19.3, React Router 7.18, Vite 8.4, Tailwind 4.3, Axios 1.22, etc.), se regeneraron los lockfiles y se creó `e2e/package.json`. `npm audit` = **0 vulnerabilidades** en los tres paquetes.
- **Secretos**: se eliminaron del working tree y del historial de Git `backend/.env.vercel.local`, `backend/.env`, `frontend/.env`, `.vercel/`, `_index.ts.bak` y `bun.lockb`. Se amplió `.gitignore`. Se generó un `JWT_SECRET` nuevo solo en `backend/.env` local (ignorado). `frontend/.env` ahora solo contiene variables públicas `VITE_*` (`VITE_API_URL=/api`, `VITE_DEMO_CREDENTIALS=true` para demo local).
- **GitHub**: se purgó el historial con `git-filter-repo` y force-push a `main` (backup local previo en `Temp/opencode/ProyectoInmob-backup-pre-purge.bundle`). Se eliminó la rama/PR vieja de Dependabot (`mongoose 6.13.5`). Se activaron Dependabot alerts, Dependabot security updates, secret scanning y push protection. Se agregó `.github/dependabot.yml` semanal y agrupado (menos mails) y CI con `npm audit`.
- **Código**: registro público fuerza `invitado`; respuestas sin hash de contraseña; email del anunciante oculto en catálogo/detalle; CORS por allowlist; rate limit; validación Zod; Helmet; `trust proxy`; errores normalizados; búsqueda con regex escapada; carga de usuario en cada request autenticada.

### Funcionalidad
- Backend único (`app.js`) compartido por `server.js`, `api/index.js` y `api/[...path].js` (Vercel), con `GET/POST/PUT/DELETE`, `GET /mine`, `PATCH /auth/me`, uploads y health check.
- Seeder ESM idempotente con 4 usuarios demo y 12 propiedades reales; `npm run dev:backend` levanta API + MongoDB en memoria + seed sin configurar nada.
- Portal completo: home con buscador, catálogo con filtros server-side en URL, detalle con galería/lightbox/WhatsApp/Google Maps/similares, favoritos, auth, perfil editable con cambio de contraseña, panel “Mis propiedades”, wizard de publicación en 3 pasos con borrador local y subida firmada a Cloudinary (con fallback por URL).
- Roles y permisos implementados en backend y UI; panel de admin para usuarios no incluido (los roles se gestionan en DB/seeder).

### UX/UI (híbrido editorial + portal)
- Investigación de competidores (Zonaprop, Argenprop, Properati, Idealista, Zillow, Redfin, Airbnb, StreetEasy) y biblioteca local de Feima Design en `docs/ux-research.md`.
- Paleta papel/tinta/terracota/oliva/dorado, tipografías Fraunces + Instrument Sans, wordmark y sello circular, hero asimétrico, tipografía editorial en precios, tarjetas 4:3 sin carrusel, sidebar sticky de filtros, bottom sheet mobile con CTA sticky, chips removibles, skeletons, estados vacío/error con reintento, toasts, diálogos accesibles, foco visible, `prefers-reduced-motion`.
- Microcopy en español rioplatense.
- **Estados de carga (2026-12-15, iteración posterior):** loader de arranque inline en `index.html` (evita pantalla blanca durante la descarga inicial del bundle), `LoadingScreen` editorial para chunks lazy y verificación de sesión, barra de progreso superior `RouteProgress` en cada navegación, `LoadingBar` + skeletons en home/catálogo/detalle/favoritos/panel/edición, indicador “Actualizando resultados…” durante el debounce de filtros/paginación, y `LoadingOverlay` al enviar login, registro, publicación/edición y perfil. Tests: 41 frontend + 15 E2E.

## 3. Cierre de Dependabot

Tras el push a `main` con los lockfiles nuevos, GitHub recalcula las alertas y las marca como `fixed` automáticamente (las alertas se asocian a `package.json`/`package-lock.json` de la rama por defecto). Verificación realizada con:

```bash
gh api "repos/Veilen1/ProyectoInmob/dependabot/alerts?state=open&per_page=100"
```

Resultado: **0 alertas abiertas** (218 cerradas como `fixed`). Dependabot queda configurado para abrir PRs agrupados los lunes (minor/patch en un solo PR por paquete), lo que reduce los correos semanales; las actualizaciones de seguridad siguen siendo inmediatas. El PR agrupado de GitHub Actions (checkout/setup-node/upload-artifact a v7) se revisó, pasó CI y se mergeó (PR #2).

### Alerta de secret scanning #1 (acción humana requerida)

GitHub Secret Scanning mantiene **1 alerta abierta** (`MongoDB Atlas Database URI with credentials`) creada el 2026-02-26, que apunta al commit viejo `8421ef1` (`backend/.env.vercel.local`, línea 3). Ese commit ya **no existe** en la rama `main` ni en el historial reescrito, pero GitHub conserva cacheados los commits del PR #1 (cerrado y con rama eliminada) y vistas de commits antiguos.

Qué hacer:
1. **Rotar la contraseña del usuario de MongoDB Atlas** (deja la credencial filtrada sin validez; es la acción principal).
2. Revocar el `VERCEL_OIDC_TOKEN` y el `JWT_SECRET` viejos (el nuevo `JWT_SECRET` local ya fue generado; cargarlo también en Vercel).
3. Una vez rotada la contraseña, resolver la alerta en GitHub → Security → Secret scanning → alerta #1 → *Resolve* → motivo **Revoked**.
4. Opcional: pedir a GitHub Support que purgue las vistas cacheadas/PR refs de los commits antiguos (la rama y el PR ya están cerrados/eliminados).

## 4. Acciones humanas pendientes (fuera del repositorio)

1. **Rotar la contraseña de MongoDB Atlas** (el usuario/contraseña viejos estuvieron expuestos en el historial anterior y en la alerta de secret scanning #1). Crear usuario dedicado `readWrite` sobre la base del proyecto y luego resolver la alerta como `revoked`.
2. **Revocar el token OIDC de Vercel** que estaba en `backend/.env.vercel.local` y regenerarlo solo si se usa.
3. **Cargar el nuevo `JWT_SECRET` en Vercel** (y en cualquier entorno extra). El valor nuevo está en `backend/.env` local; no se versiona. Al cambiarlo se invalidan los tokens viejos.
4. **Configurar Cloudinary** (cuenta gratuita) con `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` en backend local y en Vercel para habilitar la subida directa desde el wizard. Sin esto, el alta por URL sigue funcionando.
5. Revisar allowlist de IPs y backups en Atlas; considerar forzar reclonado si había otros clones del historial viejo (los hashes cambiaron por la purga).
6. Configurar las variables de entorno en Vercel y redeployar frontend/backend (ver `docs/05-despliegue.md`).
7. (Opcional) Activar branch protection en `main` exigiendo el check `CI` verde.

## 5. Notas técnicas

- `JWT_SECRET` debe tener ≥ 32 caracteres; `assertEnv()` falla rápido si falta.
- `GET /api/health` no consume rate limit y sirve para monitoreo/uptime checks.
- El límite de subida es 8 MB por imagen, hasta 10 imágenes, JPG/PNG/WebP; la firma se genera en `POST /api/uploads/signature` y el secreto de Cloudinary nunca llega al navegador.
- Los tests E2E usan `backend/scripts/dev-demo.js` (MongoDB en memoria) por lo que no tocan datos reales de Atlas.
- Lockfiles: `backend/package-lock.json`, `frontend/package-lock.json`, `e2e/package-lock.json`. El `package.json` raíz solo contiene scripts (sin dependencias).
