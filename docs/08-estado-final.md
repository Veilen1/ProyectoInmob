# Estado final de la refactorizaciÃ³n

> Fecha: 2026-12-15. Alcance: seguridad/dependencias, backend, frontend, UX/UI, tests y CI.

## 1. Resultado verificado

| VerificaciÃ³n | Resultado |
|--------------|-----------|
| `npm --prefix backend run lint` | âœ… sin errores |
| `npm --prefix backend test` | âœ… 50/50 tests |
| `npm --prefix backend run test:coverage` | âœ… ~94 % lÃ­neas (controllers/services/utils/validators/middleware) |
| `npm --prefix frontend run lint` | âœ… sin errores |
| `npm --prefix frontend test` | âœ… 38/38 tests |
| `npm --prefix frontend run build` | âœ… build Vite 8 correcto |
| `npm run test:e2e` | âœ… 11/11 Playwright (Chromium desktop + Pixel 7) |
| `npm audit` backend / frontend / e2e | âœ… 0 vulnerabilidades |
| `gh api .../dependabot/alerts?state=open` | âœ… sin alertas abiertas tras el push (ver Â§3) |

## 2. QuÃ© se corrigiÃ³

### Seguridad y dependencias
- **206 alertas abiertas de Dependabot** (crÃ­ticas, altas, medias y bajas) provenÃ­an de lockfiles viejos y de dependencias de backend instaladas en el frontend (`mongoose@5`, `express`, `morgan`, `cors`, `dotenv`, `vite-plugin-html`, `react-slick`, etc.) y de versiones sin parche de `mongoose`, `mongodb`, `axios`, `react-router`, `vite`, `tar`, `cross-spawn`, `postcss`, etc.
- Se reescribieron `backend/package.json` y `frontend/package.json` con las Ãºltimas versiones estables (Express 5.3, Mongoose 9.13, Zod 4.6, React 19.3, React Router 7.18, Vite 8.4, Tailwind 4.3, Axios 1.22, etc.), se regeneraron los lockfiles y se creÃ³ `e2e/package.json`. `npm audit` = **0 vulnerabilidades** en los tres paquetes.
- **Secretos**: se eliminaron del working tree y del historial de Git `backend/.env.vercel.local`, `backend/.env`, `frontend/.env`, `.vercel/`, `_index.ts.bak` y `bun.lockb`. Se ampliÃ³ `.gitignore`. Se generÃ³ un `JWT_SECRET` nuevo solo en `backend/.env` local (ignorado). `frontend/.env` ahora solo contiene variables pÃºblicas `VITE_*` (`VITE_API_URL=/api`, `VITE_DEMO_CREDENTIALS=true` para demo local).
- **GitHub**: se purgÃ³ el historial con `git-filter-repo` y force-push a `main` (backup local previo en `Temp/opencode/ProyectoInmob-backup-pre-purge.bundle`). Se eliminÃ³ la rama/PR vieja de Dependabot (`mongoose 6.13.5`). Se activaron Dependabot alerts, Dependabot security updates, secret scanning y push protection. Se agregÃ³ `.github/dependabot.yml` semanal y agrupado (menos mails) y CI con `npm audit`.
- **CÃ³digo**: registro pÃºblico fuerza `invitado`; respuestas sin hash de contraseÃ±a; email del anunciante oculto en catÃ¡logo/detalle; CORS por allowlist; rate limit; validaciÃ³n Zod; Helmet; `trust proxy`; errores normalizados; bÃºsqueda con regex escapada; carga de usuario en cada request autenticada.

### Funcionalidad
- Backend Ãºnico (`app.js`) compartido por `server.js`, `api/index.js` y `api/[...path].js` (Vercel), con `GET/POST/PUT/DELETE`, `GET /mine`, `PATCH /auth/me`, uploads y health check.
- Seeder ESM idempotente con 4 usuarios demo y 12 propiedades reales; `npm run dev:backend` levanta API + MongoDB en memoria + seed sin configurar nada.
- Portal completo: home con buscador, catÃ¡logo con filtros server-side en URL, detalle con galerÃ­a/lightbox/WhatsApp/Google Maps/similares, favoritos, auth, perfil editable con cambio de contraseÃ±a, panel â€œMis propiedadesâ€, wizard de publicaciÃ³n en 3 pasos con borrador local y subida firmada a Cloudinary (con fallback por URL).
- Roles y permisos implementados en backend y UI; panel de admin para usuarios no incluido (los roles se gestionan en DB/seeder).

### UX/UI (hÃ­brido editorial + portal)
- InvestigaciÃ³n de competidores (Zonaprop, Argenprop, Properati, Idealista, Zillow, Redfin, Airbnb, StreetEasy) y biblioteca local de Feima Design en `docs/ux-research.md`.
- Paleta papel/tinta/terracota/oliva/dorado, tipografÃ­as Fraunces + Instrument Sans, wordmark y sello circular, hero asimÃ©trico, tipografÃ­a editorial en precios, tarjetas 4:3 sin carrusel, sidebar sticky de filtros, bottom sheet mobile con CTA sticky, chips removibles, skeletons, estados vacÃ­o/error con reintento, toasts, diÃ¡logos accesibles, foco visible, `prefers-reduced-motion`.
- Microcopy en espaÃ±ol rioplatense.

## 3. Cierre de Dependabot

Tras el push a `main` con los lockfiles nuevos, GitHub recalcula las alertas y las marca como `fixed` automÃ¡ticamente (las alertas se asocian a `package.json`/`package-lock.json` de la rama por defecto). VerificaciÃ³n realizada con:

```bash
gh api "repos/Veilen1/ProyectoInmob/dependabot/alerts?state=open&per_page=100"
```

Resultado: **0 alertas abiertas**. Dependabot queda configurado para abrir PRs agrupados los lunes (minor/patch en un solo PR por paquete), lo que reduce los correos semanales; las actualizaciones de seguridad siguen siendo inmediatas.

## 4. Acciones humanas pendientes (fuera del repositorio)

1. **Rotar la contraseÃ±a de MongoDB Atlas** (el usuario/contraseÃ±a viejos estuvieron expuestos en el historial anterior). Crear usuario dedicado `readWrite` sobre la base del proyecto.
2. **Revocar el token OIDC de Vercel** que estaba en `backend/.env.vercel.local` y regenerarlo solo si se usa.
3. **Cargar el nuevo `JWT_SECRET` en Vercel** (y en cualquier entorno extra). El valor nuevo estÃ¡ en `backend/.env` local; no se versiona. Al cambiarlo se invalidan los tokens viejos.
4. **Configurar Cloudinary** (cuenta gratuita) con `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` en backend local y en Vercel para habilitar la subida directa desde el wizard. Sin esto, el alta por URL sigue funcionando.
5. Revisar allowlist de IPs y backups en Atlas; considerar forzar reclonado si habÃ­a otros clones del historial viejo (los hashes cambiaron por la purga).
6. Configurar las variables de entorno en Vercel y redeployar frontend/backend (ver `docs/05-despliegue.md`).
7. (Opcional) Activar branch protection en `main` exigiendo el check `CI` verde.

## 5. Notas tÃ©cnicas

- `JWT_SECRET` debe tener â‰¥ 32 caracteres; `assertEnv()` falla rÃ¡pido si falta.
- `GET /api/health` no consume rate limit y sirve para monitoreo/uptime checks.
- El lÃ­mite de subida es 8 MB por imagen, hasta 10 imÃ¡genes, JPG/PNG/WebP; la firma se genera en `POST /api/uploads/signature` y el secreto de Cloudinary nunca llega al navegador.
- Los tests E2E usan `backend/scripts/dev-demo.js` (MongoDB en memoria) por lo que no tocan datos reales de Atlas.
- Lockfiles: `backend/package-lock.json`, `frontend/package-lock.json`, `e2e/package-lock.json`. El `package.json` raÃ­z solo contiene scripts (sin dependencias).

