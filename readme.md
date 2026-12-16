# Atelier Inmobiliario

Portal inmobiliario full-stack (MERN + Vite + Tailwind CSS) para explorar, publicar y gestionar propiedades en venta y alquiler en Argentina. Nació como proyecto de portafolio y quedó refactorizado de punta a punta: seguridad, dependencias, backend único, frontend rediseñado, tests unitarios/de componentes, tests E2E y pipeline de CI.

> **Estado:** funcional y verificado. Backend 50 tests (cobertura ~97%), frontend 41 tests, E2E 15 tests (escritorio + mobile), CI en verde y `npm audit` con 0 vulnerabilidades en los tres paquetes.

---

## Funcionalidades

- **Catálogo público** con búsqueda por texto, filtros server-side (operación, tipo, moneda, precio mín./máx., dormitorios, baños, comodidades, destacadas), orden y paginación. Estado 100% reflejado en la URL (compartible y con historial).
- **Home editorial** con buscador protagonista, selección de propiedades reales, exploración por tipo y barrios.
- **Detalle de propiedad** con galería manual + lightbox accesible, ficha técnica, descripción, comodidades, ubicación con link a Google Maps, anunciante, CTA de WhatsApp con mensaje prearmado, propiedades similares y acciones de edición/borrado para dueño o admin.
- **Favoritos** persistentes en `localStorage` con página propia y contador en la navbar.
- **Autenticación y roles** (`admin`, `inmobiliario`, `invitado`): registro público siempre como `invitado`, login JWT, sesión persistente con restauración vía `/auth/me`, cierre por 401, perfil editable y cambio de contraseña.
- **Panel “Mis propiedades”** con listado de publicaciones propias, edición, borrado con diálogo accesible y estado vacío.
- **Wizard de publicación en 3 pasos** (Lo básico → Fotos → Descripción y vista previa) con validación por paso (Zod), resumen de errores con salto al campo, borrador local con autosave/restauración y vista previa en vivo.
- **Subida real de imágenes a Cloudinary** (plan gratuito) mediante firma generada en el backend; si Cloudinary no está configurado, el formulario permite agregar imágenes por URL sin romperse.
- **UX/UI híbrido editorial + portal**: paleta papel/tinta/terracota/oliva, tipografías Fraunces + Instrument Sans, tokens de Feima Design / Open Design, responsive mobile-first, estados de carga (skeletons), error con reintento y vacíos con salida, foco visible, `prefers-reduced-motion`, labels y `aria-*`.
- **Estados de carga en toda la app (pensados para deploy real)**: loader de arranque inline en el HTML antes de montar React, pantalla de carga editorial al cargar chunks de ruta y verificar sesión, barra de progreso superior en cada navegación, skeletons + barras de “Cargando/Actualizando…” en home, catálogo, detalle, favoritos, panel y edición, y overlays bloqueantes al iniciar sesión, registrarse, publicar/guardar una propiedad o actualizar el perfil.
- **Seguridad**: Helmet, CORS por allowlist, rate limiting global y de auth, validación Zod en el borde, contraseñas con bcrypt, JWT verificado contra usuario vigente en base, sanitización de búsquedas (regex escapada), límite de body y errores sin filtrar detalles internos en producción.
- **Calidad**: ESLint en backend y frontend, tests con `node:test` + `supertest` + `mongodb-memory-server`, Vitest + React Testing Library, Playwright (Chromium desktop y Pixel 7), CI en GitHub Actions, Dependabot agrupado semanal y auditoría de dependencias en CI.

---

## Stack

| Capa | Tecnología |
|------|------------|
| Frontend | React 19, React Router 7, Vite 8, Tailwind CSS 4, Axios, Zod |
| Backend | Node.js ≥ 22.12, Express 5, Mongoose 9, Zod 4, JWT, bcryptjs, Helmet, express-rate-limit, Cloudinary SDK |
| Base de datos | MongoDB (Atlas en producción; `mongodb-memory-server` para demo local y tests) |
| Tests | `node:test`, `supertest`, `mongodb-memory-server`, Vitest, Testing Library, Playwright |
| Deploy | Vercel (frontend estático + backend serverless) |

---

## Estructura

```
ProyectoInmob/
├─ backend/                 API Express + Mongoose
│  ├─ api/                  Adaptadores serverless de Vercel
│  ├─ config/               Variables de entorno y conexión a MongoDB
│  ├─ controllers/          Auth, propiedades y uploads
│  ├─ middleware/           auth/authorize, validate (Zod), errorHandler
│  ├─ models/               User, Property
│  ├─ routes/               /api/auth, /api/properties, /api/uploads
│  ├─ services/             Cloudinary (firma) y seed
│  ├─ validators/           Esquemas Zod
│  ├─ utils/                Serializers, ApiError, filtros, escapeRegex
│  ├─ scripts/dev-demo.js   API + MongoDB en memoria + datos demo
│  └─ tests/                50 tests (unitarios + integración)
├─ frontend/                SPA React + Vite
│  └─ src/
│     ├─ components/        ui/, layout/, property/
│     ├─ context/           Auth, Favoritos, Toasts
│     ├─ hooks/             useDocumentTitle, useDebouncedValue
│     ├─ lib/               API client, formato, filtros, validación de formulario
│     ├─ pages/             Home, Propiedades, Detalle, Login, Registro, Perfil, Panel, Wizard, Favoritos, 404
│     ├─ services/          authService, propertyService, uploadService
│     ├─ styles/            Tokens y estilos Tailwind 4
│     └─ test/              Setup y utilidades de testing
├─ e2e/                     Playwright (config + specs desktop/mobile)
├─ docs/                    Auditoría, arquitectura, API, seguridad, UX, testing y estado final
└─ .github/                 CI y Dependabot
```

---

## Instalación rápida

Requisitos: **Node.js ≥ 22.12** y **npm**. No hace falta instalar MongoDB para desarrollar o probar: el proyecto incluye un modo demo con MongoDB en memoria.

```bash
npm run install:all
```

### Opción A — Desarrollo local sin configurar nada (recomendado)

```bash
# Terminal 1: backend + MongoDB en memoria + datos demo (puerto 3000)
npm run dev:backend

# Terminal 2: frontend Vite (puerto 5173, proxy /api -> localhost:3000)
npm run dev:frontend
```

Abrí <http://localhost:5173>. La base en memoria se reinicia y se seedea en cada arranque.

### Opción B — Con MongoDB Atlas / local

1. Copiá `backend/.env.example` a `backend/.env` y completá:
   - `MONGO_URI`
   - `JWT_SECRET` (mínimo 32 caracteres; generar con `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
   - Opcional: `CORS_ORIGINS`, `PORT`, `AUTH_RATE_LIMIT_MAX`, `GLOBAL_RATE_LIMIT_MAX`, `CLOUDINARY_*`
2. Poblá datos demo: `npm run seed`
3. Levantá backend y frontend:
   ```bash
   npm --prefix backend start
   npm --prefix frontend run dev
   ```
4. Copiá `frontend/.env.example` a `frontend/.env` si querés cambiar `VITE_API_URL`, `VITE_PROXY_TARGET` o habilitar las cuentas demo en `/login` (`VITE_DEMO_CREDENTIALS=true`).

### Cuentas demo (seeder)

| Rol | Email | Contraseña | Permisos |
|-----|-------|------------|----------|
| Administración | `admin@atelier.test` | `Admin1234!` | Gestiona cualquier propiedad (editar/eliminar) |
| Inmobiliaria | `sofia@atelier.test` | `Agente1234!` | Publica, edita y elimina sus propiedades |
| Inmobiliaria | `martin@atelier.test` | `Agente1234!` | Publica, edita y elimina sus propiedades |
| Visitante | `visitante@atelier.test` | `Visita1234!` | Explora, guarda favoritos, consulta; no publica |

> Las cuentas nuevas registradas desde la web se crean siempre como **Visitante**. Para publicar, un administrador debe cambiar el rol a `inmobiliario` (por ejemplo desde MongoDB o el seeder). Esto evita la escalada de privilegios que existía antes.

---

## Imágenes con Cloudinary (plan gratuito)

El backend firma la subida y el navegador sube el archivo directamente a Cloudinary; el API Secret nunca se expone. La app acepta JPG, PNG y WebP de hasta 8 MB, máximo 10 imágenes por propiedad, con reordenar/portada en el wizard.

La cuenta gratuita ya fue creada y las credenciales están cargadas en `backend/.env` local (y preparadas para Vercel). El flujo de firma + upload real fue probado contra Cloudinary con éxito.

Para replicarlo en otro entorno:
1. Creá una cuenta gratuita en <https://cloudinary.com> (plan Free) o usá la existente.
2. En **Dashboard** copiá **Cloud Name**, **API Key** y **API Secret**.
3. Agregalos en `backend/.env` y en las variables de entorno de Vercel:
   ```env
   CLOUDINARY_CLOUD_NAME=tu_cloud_name
   CLOUDINARY_API_KEY=tu_api_key
   CLOUDINARY_API_SECRET=tu_api_secret
   CLOUDINARY_FOLDER=atelier-inmobiliario/propiedades
   ```
4. Reiniciá el backend. `GET /api/uploads/status` devolverá `configured: true` y el paso 2 del wizard mostrará la zona de arrastrar y soltar.

Si las variables no están configuradas, el wizard muestra un aviso y permite agregar imágenes por URL pública (funcionalidad siempre disponible).

---

## Scripts

Desde la raíz:

| Comando | Qué hace |
|---------|----------|
| `npm run install:all` | `npm ci` en backend, frontend y e2e |
| `npm run dev:backend` | API + MongoDB en memoria + seed (demo local) |
| `npm run dev:frontend` | Vite dev server en :5173 |
| `npm run seed` | Seed contra la `MONGO_URI` configurada |
| `npm run lint` | ESLint en backend y frontend |
| `npm test` | Tests backend + frontend |
| `npm run test:coverage` | Cobertura backend y frontend |
| `npm run test:e2e` | Build del frontend + Playwright (backend en memoria en :3100) |
| `npm run audit` | `npm audit` en los tres paquetes |

### Tests

```bash
# Backend: 50 tests (unitarios, auth, propiedades, uploads, seed, app)
npm --prefix backend test
npm --prefix backend run test:coverage

# Frontend: 41 tests (lógica, servicios, componentes, contexts, formularios, estados de carga)
npm --prefix frontend test
npm --prefix frontend run test:coverage

# E2E: 15 tests Playwright (desktop + mobile), servidores automáticos en puertos dedicados
npm run test:e2e

# Un solo archivo E2E
npm --prefix e2e test -- tests/public.spec.js
```

Los tests E2E levantan automáticamente:
- Backend en `http://127.0.0.1:3100` con MongoDB en memoria y datos demo (`backend/scripts/dev-demo.js`).
- Frontend buildeado con `vite preview` en `http://127.0.0.1:5199` (proxy `/api` al backend).
- No reutiliza servidores existentes: podés tener `npm run dev:backend` (3000) y `npm run dev:frontend` (5173) corriendo en paralelo sin conflicto.

La primera vez descargá Chromium para Playwright: `cd e2e && npx playwright install chromium`.

---

## API (resumen)

Base: `/api`

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| GET | `/health` | Pública | Estado del servicio y de la base |
| POST | `/auth/register` | Pública | Crea usuario con rol `invitado` (ignora `role` del body) |
| POST | `/auth/login` | Pública | Devuelve `{ token, user }` sin hash de contraseña |
| GET | `/auth/me` | Bearer | Perfil del usuario autenticado |
| PATCH | `/auth/me` | Bearer | Edita `username`, `phone`, `bio` y/o cambia contraseña |
| POST | `/auth/logout` | Pública | Cierre stateless |
| GET | `/properties` | Pública | Lista paginada con filtros: `search`, `page`, `limit`, `sort` (`createdAt`, `-createdAt`, `price`, `-price`), `operation`, `propertyType`, `currency`, `minPrice`, `maxPrice`, `bedrooms`, `bathrooms`, `amenities` (CSV), `featured`, `ids` (CSV) |
| GET | `/properties/mine` | `admin`/`inmobiliario` | Propiedades del usuario autenticado |
| GET | `/properties/:id` | Pública | Detalle |
| POST | `/properties` | `admin`/`inmobiliario` | Crea propiedad (dueño = usuario del token) |
| PUT | `/properties/:id` | Dueño o `admin` | Actualiza propiedad |
| DELETE | `/properties/:id` | Dueño o `admin` | Elimina propiedad |
| GET | `/uploads/status` | Pública | Indica si Cloudinary está configurado y límites |
| POST | `/uploads/signature` | `admin`/`inmobiliario` | Devuelve firma temporal para subir a Cloudinary |

Errores consistentes: `{ error, code, details? }` con códigos HTTP 400/401/403/404/413/429/503. El detalle completo está en [`docs/03-api.md`](docs/03-api.md).

---

## Deploy en Vercel

### Backend (proyecto Vercel `atelier-inmob-api`)
- **Root Directory:** `backend`
- **Framework Preset:** Other
- **Variables de entorno:** `MONGO_URI`, `JWT_SECRET` (nuevo, ≥32 chars), `NODE_ENV=production`, `CORS_ORIGINS=https://proyecto-inmob.vercel.app,https://www.proyecto-inmob.vercel.app`, y `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`.
- `backend/vercel.json` enruta `/api/*` a la función catch-all `api/[...path].js`, que inicializa entorno/conexión una sola vez y delega en `app.js` (misma app que en local).
- URL de producción: `https://atelier-inmob-api.vercel.app`.

### Frontend (proyecto Vercel `proyecto-inmob`)
- **Root Directory:** `frontend`
- **Build Command:** `npm run build` · **Output Directory:** `dist`
- **Variable de entorno:** `VITE_API_URL=https://atelier-inmob-api.vercel.app/api` (sin barra final). `VITE_DEMO_CREDENTIALS=false` en producción (si no está definida, queda apagado).
- `frontend/vercel.json` ya incluye el rewrite SPA a `/index.html`.
- URL de producción: `https://proyecto-inmob.vercel.app`.

Checklist post-deploy: `GET https://tu-backend.vercel.app/api/health` debe devolver `{ status: "ok", db: "connected" }`; probar registro/login, listado y creación de propiedad. Ver [`docs/05-despliegue.md`](docs/05-despliegue.md).

---

## Seguridad — estado del incidente de secretos

Se detectaron y removieron del repositorio (y de todo el historial de Git) credenciales reales que estaban versionadas: `backend/.env.vercel.local` (con `MONGO_URI`, `JWT_SECRET` y `VERCEL_OIDC_TOKEN`), `backend/.env` y `frontend/.env`. También se eliminó el frontend que exponía variables de backend con prefijo `VITE_` y se regeneró el `JWT_SECRET` local.

**Bloqueantes de seguridad ya ejecutados:**
- **MongoDB Atlas rotado:** se creó el usuario dedicado `atelier_app`, se eliminó el usuario viejo `Veilen` (`atlasAdmin`) que estaba filtrado y se actualizó `MONGO_URI` al cluster actual. La base quedó seedeada con los datos demo.
- **Secret Scanning:** la alerta #1 quedó resuelta como `revoked` (la credencial vieja ya no existe).
- **Cloudinary:** cuenta gratuita creada, credenciales cargadas en `backend/.env` y flujo de upload firmado probado contra Cloudinary.
- **Frontend Vercel:** `proyecto-inmob.vercel.app` deployado; `VITE_API_URL` apunta al backend `proyecto-inmob-api.vercel.app` y se quitaron `JWT_SECRET`/`MONGO_URI` del proyecto frontend.

**Deploy en producción (completado):**
- Frontend: <https://proyecto-inmob.vercel.app> (proyecto `proyecto-inmob`, root `frontend`).
- Backend: <https://atelier-inmob-api.vercel.app> (proyecto `atelier-inmob-api`, root `backend`), con `MONGO_URI`, `JWT_SECRET`, `CORS_ORIGINS` y `CLOUDINARY_*` configurados en Vercel.
- Smoke test real en producción: home con catálogo, login demo, publicación con subida real a Cloudinary, detalle, eliminación y 404 verificado.

**Recomendado (no bloqueante):** activar backups en Atlas, revisar allowlist de IPs y branch protection en `main`; opcionalmente limpiar `NODE_ENV`/`PORT` sobrantes del proyecto frontend de Vercel.

Las **alertas de Dependabot se cerraron** (0 abiertas, 218 como `fixed`) actualizando todas las dependencias a versiones parcheadas y regenerando lockfiles limpios (`npm audit` = 0 vulnerabilidades). Dependabot queda configurado semanal y agrupado para reducir ruido, y el repo tiene CI + auditoría en cada push.

Detalle completo en [`docs/04-seguridad.md`](docs/04-seguridad.md) y [`docs/08-estado-final.md`](docs/08-estado-final.md).

---

## Documentación

- [`docs/00-auditoria.md`](docs/00-auditoria.md) — auditoría inicial del proyecto.
- [`docs/01-plan.md`](docs/01-plan.md) — plan de implementación y estado.
- [`docs/02-arquitectura.md`](docs/02-arquitectura.md) — arquitectura.
- [`docs/03-api.md`](docs/03-api.md) — contrato de API.
- [`docs/04-seguridad.md`](docs/04-seguridad.md) — incidente y checklist de seguridad.
- [`docs/05-despliegue.md`](docs/05-despliegue.md) — despliegue y operación.
- [`docs/06-ui-design.md`](docs/06-ui-design.md) — sistema de diseño implementado.
- [`docs/07-testing.md`](docs/07-testing.md) — estrategia y comandos de testing.
- [`docs/08-estado-final.md`](docs/08-estado-final.md) — verificación final y pendientes.
- [`docs/ux-research.md`](docs/ux-research.md) — investigación de competidores y Feima Design.
