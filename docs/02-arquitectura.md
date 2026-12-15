# Arquitectura — Atelier Inmobiliario

## 1. Vista general

```mermaid
flowchart LR
    U[Usuario] -->|HTTPS| F[Frontend SPA<br/>React 19 + Vite 8 + Tailwind 4]
    F -->|REST /api<br/>JWT Bearer| A[API Express 5]
    A -->|Mongoose 9| D[(MongoDB Atlas)]
    F -->|firma + upload directo| C[Cloudinary]
    A -->|firma temporal| C
    F -.->|estático| V1[Vercel CDN]
    A -.->|serverless| V2[Vercel Functions]
```

- **Frontend**: SPA React 19 con React Router 7, Vite 8, Tailwind CSS 4 y Axios. Se sirve como sitio estático (Vercel/Nginx). Fuentes Fraunces + Instrument Sans vía Google Fonts con `display=swap`.
- **Backend**: API REST Express 5. Un único `createApp()` en `app.js` se usa en `server.js` (Node), `scripts/dev-demo.js` (MongoDB en memoria), `api/index.js` y `api/[...path].js` (Vercel Functions).
- **Base de datos**: MongoDB Atlas en producción; `mongodb-memory-server` para demo local y tests.
- **Autenticación**: JWT stateless HS256 de 7 días en `Authorization: Bearer`. El middleware `auth` recarga el usuario desde Mongo en cada request (roles vigentes, cuentas eliminadas invalidadas).
- **Imágenes**: el backend firma con Cloudinary SDK (`POST /api/uploads/signature`, solo roles habilitados); el navegador sube el archivo directo a Cloudinary; se guarda `secure_url` en `Property.images`. Fallback por URL si Cloudinary no está configurado.
- **Favoritos**: `localStorage` (sin backend), sincronizado entre pestañas con evento `storage`.

## 2. Flujo de una request

```mermaid
sequenceDiagram
    participant C as Cliente
    participant M as Middlewares
    participant R as Router
    participant Ctl as Controller
    participant DB as Mongo
    C->>M: GET /api/properties?page=1&operation=venta
    M->>M: helmet, cors, json (100kb), rate-limit, morgan (no prod/test)
    M->>R: request
    R->>R: validate (zod) → req.validated
    R->>Ctl: handler
    Ctl->>DB: Mongoose query (filtros escapados, sort, skip/limit)
    DB-->>Ctl: documentos
    Ctl-->>C: JSON serializado (sin email del anunciante)
    Note over M,C: Errores → errorHandler → JSON normalizado { error, code, details? }
```

Rutas protegidas: `auth` (JWT + carga de usuario) → `authorize(roles)` → `validate` → controller → verificación de propiedad del recurso (dueño o admin).

## 3. Estructura de carpetas

```text
ProyectoInmob/
├─ backend/
│  ├─ api/index.js, api/[...path].js   # Adaptadores serverless (importan app.js)
│  ├─ app.js                           # createApp(): middlewares + rutas + rate limits
│  ├─ server.js                        # Bootstrap: assertEnv + connectDB + listen + shutdown
│  ├─ serverless.js                    # Init cacheado para Vercel
│  ├─ config/{db,env}.js               # Conexión cacheada y configuración
│  ├─ controllers/                     # authController, propertyController, uploadController
│  ├─ middleware/                      # auth, validate, errorHandler
│  ├─ models/                          # User, Property (enums exportados)
│  ├─ routes/                          # authRoutes, propertyRoutes, uploadRoutes
│  ├─ services/                        # cloudinaryService, seedService
│  ├─ utils/                           # ApiError, asyncHandler, serializers, propertyFilter, escapeRegex
│  ├─ validators/                      # authSchemas, propertySchemas (Zod 4)
│  ├─ scripts/dev-demo.js              # API + Mongo en memoria + seed
│  ├─ seeder.js                        # Seed contra MONGO_URI
│  └─ tests/                           # 50 tests (node:test + supertest + mongodb-memory-server)
├─ frontend/
│  ├─ index.html                       # Entry Vite (lang es-AR, fuentes, metas OG)
│  ├─ src/
│  │  ├─ main.jsx, App.jsx             # Providers + rutas lazy
│  │  ├─ styles/index.css              # Tailwind 4 @theme + tokens + animaciones
│  │  ├─ lib/                          # api, apiError, constants, format, whatsapp, propertyFilters, propertyForm
│  │  ├─ services/                     # authService, propertyService, uploadService
│  │  ├─ context/                      # AuthContext, FavoritesContext, ToastContext
│  │  ├─ hooks/                        # useDocumentTitle, useDebouncedValue
│  │  ├─ components/
│  │  │  ├─ layout/                    # Navbar, Footer, Layout, Logo, RequireAuth
│  │  │  ├─ ui/                        # Button, Field, Badge, Dialog/ConfirmDialog, Feedback, Pagination, Icons
│  │  │  └─ property/                  # PropertyCard, PropertyImage, FavoriteButton, FilterPanel, ImageUploader, PropertyGallery
│  │  ├─ pages/                        # Home, Properties, PropertyDetail, Login, Register, Favorites, Profile, Dashboard, PropertyForm, NotFound
│  │  └─ test/                         # setup y testUtils
│  └─ vite.config.js                   # proxy /api, Vitest config
├─ e2e/                                # Playwright config + tests (public, auth-publish, admin)
├─ docs/
└─ .github/                            # ci.yml + dependabot.yml
```

## 4. Modelo de datos

```mermaid
erDiagram
    USER ||--o{ PROPERTY : publica
    USER {
        ObjectId _id
        string username UK
        string email UK
        string password
        string role
        string phone
        string bio
        date createdAt
        date updatedAt
    }
    PROPERTY {
        ObjectId _id
        string title
        string description
        string operation
        string propertyType
        string currency
        number price
        number expenses
        number bedrooms
        number bathrooms
        number parking
        number area
        string location
        string address
        string whatsapp
        string[] amenities
        boolean featured
        string[] images
        ObjectId user FK
        date createdAt
        date updatedAt
    }
```

- `role` ∈ `{ admin, inmobiliario, invitado }`, default `invitado`.
- `password` con `select: false` y hash bcrypt (10 rondas) en `pre.save`; `toJSON` y serializers lo excluyen.
- `Property.user` es obligatorio y se asigna desde el token (nunca del body).
- `Property.images`: máximo 10 URLs `http(s)`; `amenities` validadas contra enum.
- Índices: `createdAt: -1`, `price: 1`, `location: 1`, `{ operation, propertyType }`, `{ featured: -1, createdAt: -1 }`, `user: 1`.
- Búsqueda: regex escapada sobre `title`, `location`, `address`, `description` (case-insensitive).

## 5. Decisiones y trade-offs

| Decisión | Alternativa descartada | Por qué |
|----------|------------------------|---------|
| JWT en `localStorage` | Cookies httpOnly + refresh | Simple para demo/portafolio; mitigado con CSP/Helmet, sin `dangerouslySetInnerHTML`, cierre por 401; deuda documentada (Fase 5). |
| Un `app.js` compartido | Serverless duplicado | Una sola fuente de verdad entre local, demo y Vercel. |
| Zod 4 en el borde | Validación manual | Errores 400 consistentes, coerción de query, mensajes en español. |
| Filtros y paginación server-side | Filtrar en cliente | Escala con el catálogo y permite URLs compartibles. |
| Favoritos en `localStorage` | Favoritos por usuario en DB | Cero fricción sin cuenta; la UI aclara que se guardan en el navegador. |
| Subida firmada directa a Cloudinary | Multer en el backend | Serverless-friendly (sin disco efímero), plan gratuito, secreto nunca sale del backend. |
| Wizard de 3 pasos con borrador local | Formulario único | Mejor UX mobile/desktop; autosave evita pérdida de datos. |
| Tailwind 4 + tokens CSS | UI kit pesado | Control total del estilo editorial, bundle liviano y sin dependencias de carrusel. |
| `mongodb-memory-server` para dev/test | Requerir Mongo local/Docker | Clonar y correr con un comando; CI reproducible. |

## 6. Variables de entorno

| Variable | Dónde | Obligatoria | Ejemplo |
|----------|-------|-------------|---------|
| `MONGO_URI` | backend | Sí | `mongodb+srv://user:pass@cluster/db` |
| `JWT_SECRET` | backend | Sí (≥ 32 chars) | cadena aleatoria de 96 hex |
| `JWT_EXPIRES_IN` | backend | No (7d) | `7d` |
| `PORT` | backend | No (3000) | `3000` |
| `NODE_ENV` | backend | No | `development` / `production` |
| `CORS_ORIGINS` | backend | No en dev | `https://app.vercel.app,http://localhost:5173` |
| `AUTH_RATE_LIMIT_MAX` / `GLOBAL_RATE_LIMIT_MAX` | backend | No (10 / 300) | enteros |
| `CLOUDINARY_CLOUD_NAME` | backend | No (habilita uploads) | `mi-cloud` |
| `CLOUDINARY_API_KEY` | backend | No | `123...` |
| `CLOUDINARY_API_SECRET` | backend | No | secreto |
| `CLOUDINARY_FOLDER` | backend | No | `atelier-inmobiliario/propiedades` |
| `VITE_API_URL` | frontend | No (`/api` por defecto) | `https://backend.vercel.app/api` |
| `VITE_DEMO_CREDENTIALS` | frontend | No | `true` solo demo local |
| `VITE_PROXY_TARGET` | frontend (dev) | No | `http://localhost:3000` |

## 7. Despliegue

- **Frontend**: build estático (`dist/`) con rewrite SPA a `/index.html` (`frontend/vercel.json`).
- **Backend**: `backend/vercel.json` enruta `/api/(.*)` a `api/[...path].js`; la conexión Mongoose se cachea en el módulo (sin reconectar por request).
- **CORS**: `CORS_ORIGINS` debe incluir el dominio final del frontend (y previews si se usan), sin barra final.
- **CI**: `.github/workflows/ci.yml` corre backend, frontend y E2E; `npm audit --audit-level=high` en cada paquete.
