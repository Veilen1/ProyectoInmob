# Atelier Inmobiliario

Portal inmobiliario full-stack (MERN + Vite + Tailwind CSS) para explorar, publicar y gestionar propiedades en venta y alquiler en Argentina. NaciÃ³ como proyecto de portafolio y quedÃ³ refactorizado de punta a punta: seguridad, dependencias, backend Ãºnico, frontend rediseÃ±ado, tests unitarios/de componentes, tests E2E y pipeline de CI.

> **Estado:** funcional y verificado. Backend 50 tests (cobertura ~97%), frontend 38 tests, E2E 11 tests (escritorio + mobile) y `npm audit` con 0 vulnerabilidades en los tres paquetes.

---

## Funcionalidades

- **CatÃ¡logo pÃºblico** con bÃºsqueda por texto, filtros server-side (operaciÃ³n, tipo, moneda, precio mÃ­n./mÃ¡x., dormitorios, baÃ±os, comodidades, destacadas), orden y paginaciÃ³n. Estado 100% reflejado en la URL (compartible y con historial).
- **Home editorial** con buscador protagonista, selecciÃ³n de propiedades reales, exploraciÃ³n por tipo y barrios.
- **Detalle de propiedad** con galerÃ­a manual + lightbox accesible, ficha tÃ©cnica, descripciÃ³n, comodidades, ubicaciÃ³n con link a Google Maps, anunciante, CTA de WhatsApp con mensaje prearmado, propiedades similares y acciones de ediciÃ³n/borrado para dueÃ±o o admin.
- **Favoritos** persistentes en `localStorage` con pÃ¡gina propia y contador en la navbar.
- **AutenticaciÃ³n y roles** (`admin`, `inmobiliario`, `invitado`): registro pÃºblico siempre como `invitado`, login JWT, sesiÃ³n persistente con restauraciÃ³n vÃ­a `/auth/me`, cierre por 401, perfil editable y cambio de contraseÃ±a.
- **Panel â€œMis propiedadesâ€** con listado de publicaciones propias, ediciÃ³n, borrado con diÃ¡logo accesible y estado vacÃ­o.
- **Wizard de publicaciÃ³n en 3 pasos** (Lo bÃ¡sico â†’ Fotos â†’ DescripciÃ³n y vista previa) con validaciÃ³n por paso (Zod), resumen de errores con salto al campo, borrador local con autosave/restauraciÃ³n y vista previa en vivo.
- **Subida real de imÃ¡genes a Cloudinary** (plan gratuito) mediante firma generada en el backend; si Cloudinary no estÃ¡ configurado, el formulario permite agregar imÃ¡genes por URL sin romperse.
- **UX/UI hÃ­brido editorial + portal**: paleta papel/tinta/terracota/oliva, tipografÃ­as Fraunces + Instrument Sans, tokens de Feima Design / Open Design, responsive mobile-first, estados de carga (skeletons), error con reintento y vacÃ­os con salida, foco visible, `prefers-reduced-motion`, labels y `aria-*`.
- **Seguridad**: Helmet, CORS por allowlist, rate limiting global y de auth, validaciÃ³n Zod en el borde, contraseÃ±as con bcrypt, JWT verificado contra usuario vigente en base, sanitizaciÃ³n de bÃºsquedas (regex escapada), lÃ­mite de body y errores sin filtrar detalles internos en producciÃ³n.
- **Calidad**: ESLint en backend y frontend, tests con `node:test` + `supertest` + `mongodb-memory-server`, Vitest + React Testing Library, Playwright (Chromium desktop y Pixel 7), CI en GitHub Actions, Dependabot agrupado semanal y auditorÃ­a de dependencias en CI.

---

## Stack

| Capa | TecnologÃ­a |
|------|------------|
| Frontend | React 19, React Router 7, Vite 8, Tailwind CSS 4, Axios, Zod |
| Backend | Node.js â‰¥ 22.12, Express 5, Mongoose 9, Zod 4, JWT, bcryptjs, Helmet, express-rate-limit, Cloudinary SDK |
| Base de datos | MongoDB (Atlas en producciÃ³n; `mongodb-memory-server` para demo local y tests) |
| Tests | `node:test`, `supertest`, `mongodb-memory-server`, Vitest, Testing Library, Playwright |
| Deploy | Vercel (frontend estÃ¡tico + backend serverless) |

---

## Estructura

```
ProyectoInmob/
â”œâ”€ backend/                 API Express + Mongoose
â”‚  â”œâ”€ api/                  Adaptadores serverless de Vercel
â”‚  â”œâ”€ config/               Variables de entorno y conexiÃ³n a MongoDB
â”‚  â”œâ”€ controllers/          Auth, propiedades y uploads
â”‚  â”œâ”€ middleware/           auth/authorize, validate (Zod), errorHandler
â”‚  â”œâ”€ models/               User, Property
â”‚  â”œâ”€ routes/               /api/auth, /api/properties, /api/uploads
â”‚  â”œâ”€ services/             Cloudinary (firma) y seed
â”‚  â”œâ”€ validators/           Esquemas Zod
â”‚  â”œâ”€ utils/                Serializers, ApiError, filtros, escapeRegex
â”‚  â”œâ”€ scripts/dev-demo.js   API + MongoDB en memoria + datos demo
â”‚  â””â”€ tests/                50 tests (unitarios + integraciÃ³n)
â”œâ”€ frontend/                SPA React + Vite
â”‚  â””â”€ src/
â”‚     â”œâ”€ components/        ui/, layout/, property/
â”‚     â”œâ”€ context/           Auth, Favoritos, Toasts
â”‚     â”œâ”€ hooks/             useDocumentTitle, useDebouncedValue
â”‚     â”œâ”€ lib/               API client, formato, filtros, validaciÃ³n de formulario
â”‚     â”œâ”€ pages/             Home, Propiedades, Detalle, Login, Registro, Perfil, Panel, Wizard, Favoritos, 404
â”‚     â”œâ”€ services/          authService, propertyService, uploadService
â”‚     â”œâ”€ styles/            Tokens y estilos Tailwind 4
â”‚     â””â”€ test/              Setup y utilidades de testing
â”œâ”€ e2e/                     Playwright (config + specs desktop/mobile)
â”œâ”€ docs/                    AuditorÃ­a, arquitectura, API, seguridad, UX, testing y estado final
â””â”€ .github/                 CI y Dependabot
```

---

## InstalaciÃ³n rÃ¡pida

Requisitos: **Node.js â‰¥ 22.12** y **npm**. No hace falta instalar MongoDB para desarrollar o probar: el proyecto incluye un modo demo con MongoDB en memoria.

```bash
npm run install:all
```

### OpciÃ³n A â€” Desarrollo local sin configurar nada (recomendado)

```bash
# Terminal 1: backend + MongoDB en memoria + datos demo (puerto 3000)
npm run dev:backend

# Terminal 2: frontend Vite (puerto 5173, proxy /api -> localhost:3000)
npm run dev:frontend
```

AbrÃ­ <http://localhost:5173>. La base en memoria se reinicia y se seedea en cada arranque.

### OpciÃ³n B â€” Con MongoDB Atlas / local

1. CopiÃ¡ `backend/.env.example` a `backend/.env` y completÃ¡:
   - `MONGO_URI`
   - `JWT_SECRET` (mÃ­nimo 32 caracteres; generar con `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
   - Opcional: `CORS_ORIGINS`, `PORT`, `AUTH_RATE_LIMIT_MAX`, `GLOBAL_RATE_LIMIT_MAX`, `CLOUDINARY_*`
2. PoblÃ¡ datos demo: `npm run seed`
3. LevantÃ¡ backend y frontend:
   ```bash
   npm --prefix backend start
   npm --prefix frontend run dev
   ```
4. CopiÃ¡ `frontend/.env.example` a `frontend/.env` si querÃ©s cambiar `VITE_API_URL`, `VITE_PROXY_TARGET` o habilitar las cuentas demo en `/login` (`VITE_DEMO_CREDENTIALS=true`).

### Cuentas demo (seeder)

| Rol | Email | ContraseÃ±a | Permisos |
|-----|-------|------------|----------|
| AdministraciÃ³n | `admin@atelier.test` | `Admin1234!` | Gestiona cualquier propiedad (editar/eliminar) |
| Inmobiliaria | `sofia@atelier.test` | `Agente1234!` | Publica, edita y elimina sus propiedades |
| Inmobiliaria | `martin@atelier.test` | `Agente1234!` | Publica, edita y elimina sus propiedades |
| Visitante | `visitante@atelier.test` | `Visita1234!` | Explora, guarda favoritos, consulta; no publica |

> Las cuentas nuevas registradas desde la web se crean siempre como **Visitante**. Para publicar, un administrador debe cambiar el rol a `inmobiliario` (por ejemplo desde MongoDB o el seeder). Esto evita la escalada de privilegios que existÃ­a antes.

---

## ImÃ¡genes con Cloudinary (plan gratuito)

El backend firma la subida y el navegador sube el archivo directamente a Cloudinary; el API Secret nunca se expone. La app acepta JPG, PNG y WebP de hasta 8 MB, mÃ¡ximo 10 imÃ¡genes por propiedad, con reordenar/portada en el wizard.

1. CreÃ¡ una cuenta gratuita en <https://cloudinary.com> (plan Free, suficiente para demo/portafolio).
2. En **Dashboard** copiÃ¡ **Cloud Name**, **API Key** y **API Secret**.
3. Agregalos en `backend/.env` (y en las variables de entorno de Vercel para producciÃ³n):
   ```env
   CLOUDINARY_CLOUD_NAME=tu_cloud_name
   CLOUDINARY_API_KEY=tu_api_key
   CLOUDINARY_API_SECRET=tu_api_secret
   CLOUDINARY_FOLDER=atelier-inmobiliario/propiedades
   ```
4. ReiniciÃ¡ el backend. `GET /api/uploads/status` devolverÃ¡ `configured: true` y el paso 2 del wizard mostrarÃ¡ la zona de arrastrar y soltar.

Si las variables no estÃ¡n configuradas, el wizard muestra un aviso y permite agregar imÃ¡genes por URL pÃºblica (funcionalidad siempre disponible).

---

## Scripts

Desde la raÃ­z:

| Comando | QuÃ© hace |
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

# Frontend: 38 tests (lÃ³gica, servicios, componentes, contexts, formularios)
npm --prefix frontend test
npm --prefix frontend run test:coverage

# E2E: 11 tests Playwright (desktop + mobile), servidores automÃ¡ticos
npm run test:e2e

# Un solo archivo E2E
npm --prefix e2e test -- tests/public.spec.js
```

Los tests E2E levantan automÃ¡ticamente:
- Backend en `http://127.0.0.1:3100` con MongoDB en memoria y datos demo (`backend/scripts/dev-demo.js`).
- Frontend buildeado con `vite preview` en `http://127.0.0.1:5173` (proxy `/api` al backend).

La primera vez descargÃ¡ Chromium para Playwright: `cd e2e && npx playwright install chromium`.

---

## API (resumen)

Base: `/api`

| MÃ©todo | Ruta | Auth | DescripciÃ³n |
|--------|------|------|-------------|
| GET | `/health` | PÃºblica | Estado del servicio y de la base |
| POST | `/auth/register` | PÃºblica | Crea usuario con rol `invitado` (ignora `role` del body) |
| POST | `/auth/login` | PÃºblica | Devuelve `{ token, user }` sin hash de contraseÃ±a |
| GET | `/auth/me` | Bearer | Perfil del usuario autenticado |
| PATCH | `/auth/me` | Bearer | Edita `username`, `phone`, `bio` y/o cambia contraseÃ±a |
| POST | `/auth/logout` | PÃºblica | Cierre stateless |
| GET | `/properties` | PÃºblica | Lista paginada con filtros: `search`, `page`, `limit`, `sort` (`createdAt`, `-createdAt`, `price`, `-price`), `operation`, `propertyType`, `currency`, `minPrice`, `maxPrice`, `bedrooms`, `bathrooms`, `amenities` (CSV), `featured`, `ids` (CSV) |
| GET | `/properties/mine` | `admin`/`inmobiliario` | Propiedades del usuario autenticado |
| GET | `/properties/:id` | PÃºblica | Detalle |
| POST | `/properties` | `admin`/`inmobiliario` | Crea propiedad (dueÃ±o = usuario del token) |
| PUT | `/properties/:id` | DueÃ±o o `admin` | Actualiza propiedad |
| DELETE | `/properties/:id` | DueÃ±o o `admin` | Elimina propiedad |
| GET | `/uploads/status` | PÃºblica | Indica si Cloudinary estÃ¡ configurado y lÃ­mites |
| POST | `/uploads/signature` | `admin`/`inmobiliario` | Devuelve firma temporal para subir a Cloudinary |

Errores consistentes: `{ error, code, details? }` con cÃ³digos HTTP 400/401/403/404/413/429/503. El detalle completo estÃ¡ en [`docs/03-api.md`](docs/03-api.md).

---

## Deploy en Vercel

### Backend (proyecto Vercel 1)
- **Root Directory:** `backend`
- **Framework Preset:** Other
- **Variables de entorno:** `MONGO_URI`, `JWT_SECRET` (nuevo, â‰¥32 chars), `CORS_ORIGINS=https://tu-frontend.vercel.app`, y opcionalmente `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER`.
- `backend/vercel.json` enruta `/api/*` a la funciÃ³n catch-all `api/[...path].js`, que inicializa entorno/conexiÃ³n una sola vez y delega en `app.js` (misma app que en local).

### Frontend (proyecto Vercel 2)
- **Root Directory:** `frontend`
- **Build Command:** `npm run build` Â· **Output Directory:** `dist`
- **Variable de entorno:** `VITE_API_URL=https://tu-backend.vercel.app/api` (sin barra final). `VITE_DEMO_CREDENTIALS=false` en producciÃ³n.
- `frontend/vercel.json` ya incluye el rewrite SPA a `/index.html`.

Checklist post-deploy: `GET https://tu-backend.vercel.app/api/health` debe devolver `{ status: "ok", db: "connected" }`; probar registro/login, listado y creaciÃ³n de propiedad. Ver [`docs/05-despliegue.md`](docs/05-despliegue.md).

---

## Seguridad â€” estado del incidente de secretos

Se detectaron y removieron del repositorio (y de todo el historial de Git) credenciales reales que estaban versionadas: `backend/.env.vercel.local` (con `MONGO_URI`, `JWT_SECRET` y `VERCEL_OIDC_TOKEN`), `backend/.env` y `frontend/.env`. TambiÃ©n se eliminÃ³ el frontend que exponÃ­a variables de backend con prefijo `VITE_` y se regenerÃ³ el `JWT_SECRET` local.

**Acciones humanas pendientes (no se pueden hacer desde el repo):**
1. **Rotar la contraseÃ±a del usuario de MongoDB Atlas** (y usar un usuario dedicado con permisos mÃ­nimos).
2. **Revocar el token OIDC de Vercel** expuesto y regenerarlo solo si se necesita.
3. **Configurar el nuevo `JWT_SECRET` en Vercel** (el valor nuevo estÃ¡ solo en `backend/.env` local, ignorado por Git) y en cualquier otro entorno. Al cambiarlo se invalidan todos los tokens viejos.
4. Activar backups en Atlas y revisar la allowlist de IPs.

Las alertas de Dependabot se cerraron actualizando todas las dependencias a versiones parcheadas y regenerando lockfiles limpios (`npm audit` = 0 vulnerabilidades). Dependabot queda configurado semanal y agrupado para reducir ruido, y el repo tiene CI + auditorÃ­a en cada push. Detalle completo en [`docs/04-seguridad.md`](docs/04-seguridad.md) y [`docs/08-estado-final.md`](docs/08-estado-final.md).

---

## DocumentaciÃ³n

- [`docs/00-auditoria.md`](docs/00-auditoria.md) â€” auditorÃ­a inicial del proyecto.
- [`docs/01-plan.md`](docs/01-plan.md) â€” plan de implementaciÃ³n y estado.
- [`docs/02-arquitectura.md`](docs/02-arquitectura.md) â€” arquitectura.
- [`docs/03-api.md`](docs/03-api.md) â€” contrato de API.
- [`docs/04-seguridad.md`](docs/04-seguridad.md) â€” incidente y checklist de seguridad.
- [`docs/05-despliegue.md`](docs/05-despliegue.md) â€” despliegue y operaciÃ³n.
- [`docs/06-ui-design.md`](docs/06-ui-design.md) â€” sistema de diseÃ±o implementado.
- [`docs/07-testing.md`](docs/07-testing.md) â€” estrategia y comandos de testing.
- [`docs/08-estado-final.md`](docs/08-estado-final.md) â€” verificaciÃ³n final y pendientes.
- [`docs/ux-research.md`](docs/ux-research.md) â€” investigaciÃ³n de competidores y Feima Design.

