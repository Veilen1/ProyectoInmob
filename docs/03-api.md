# Contrato de API — Atelier Inmobiliario

Base local: `http://localhost:3000/api`
Base producción: `https://<backend>.vercel.app/api`

Todas las respuestas son `application/json`. Los errores usan la forma:

```json
{
  "error": "Mensaje legible",
  "code": "VALIDATION_ERROR",
  "details": [{ "path": "price", "message": "El precio no puede ser negativo" }]
}
```

Códigos: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `PAYLOAD_TOO_LARGE` (413), `RATE_LIMITED` (429), `SERVICE_UNAVAILABLE` / `UPLOAD_NOT_CONFIGURED` (503), `INTERNAL_ERROR` (500).

## Autenticación y roles

`Authorization: Bearer <jwt>`. El token expira en **7 días** (configurable con `JWT_EXPIRES_IN`) e incluye `{ id, role }`. En cada request protegida el middleware `auth` verifica la firma y **recarga el usuario desde MongoDB**, por lo que un cambio de rol o la eliminación de la cuenta se reflejan de inmediato.

| Rol | Ver catálogo | Crear | Editar propias | Editar todas | Eliminar propias | Eliminar todas | Firmar upload |
|-----|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| `invitado` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `inmobiliario` | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | ✅ |
| `admin` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

> El registro público crea siempre `invitado` (el campo `role` del body se descarta en la validación Zod y el controller lo fuerza). Para publicar, un administrador debe habilitar el rol en la base o vía seeder.

---

## Health e info

### `GET /api/health`
```json
{ "status": "ok", "db": "connected", "uptime": 123.45, "timestamp": "2026-12-15T12:00:00.000Z" }
```
No consume rate limit.

### `GET /api`
Información básica del servicio y lista de prefijos disponibles.

---

## Auth

### `POST /api/auth/register`
Body: `{ "username": "juan", "email": "juan@example.com", "password": "Password123" }`
- `201`: `{ "message": "Usuario registrado correctamente", "user": { "id", "username", "email", "role": "invitado", "phone", "bio" } }`
- `400`: email/usuario duplicado o validación (`password` 8–72, `username` 3–40).

### `POST /api/auth/login`
Body: `{ "email": "juan@example.com", "password": "Password123" }`
- `200`: `{ "token": "<jwt>", "user": { "id", "username", "email", "role", "phone", "bio" } }`
- `401`: `Email o contraseña incorrectos` (mismo mensaje para email inexistente y clave incorrecta).
- `429`: demasiados intentos fallidos (10 cada 15 min por IP; configurable con `AUTH_RATE_LIMIT_MAX`).

### `GET /api/auth/me` 🔒
- `200`: `{ "user": { "id", "username", "email", "role", "phone", "bio" } }`.
- `401`: token ausente, inválido, vencido o cuenta eliminada.

### `PATCH /api/auth/me` 🔒
Body opcional: `username`, `phone` (hasta 30 chars, `+ dígitos espacios ( ) . -`), `bio` (hasta 280), y para cambiar contraseña `currentPassword` + `newPassword` (8–72).
- `200`: `{ "message": "Perfil actualizado", "user": { ... } }`
- `400`: validación o contraseña actual incorrecta (`details[].path = "currentPassword"`).

### `POST /api/auth/logout`
Stateless: `{ "message": "Sesión cerrada" }`. El cliente elimina el token.

---

## Propiedades

### Modelo público (`serializeProperty`)

```json
{
  "_id": "65f...",
  "title": "Casa en Palermo",
  "description": "…",
  "operation": "venta",
  "propertyType": "casa",
  "currency": "USD",
  "price": 250000,
  "expenses": 0,
  "bedrooms": 3,
  "bathrooms": 2,
  "parking": 1,
  "area": 180,
  "location": "Palermo, CABA",
  "address": "Gorriti 4800",
  "whatsapp": "+54 9 11 5555 0101",
  "amenities": ["pileta", "jardin"],
  "featured": true,
  "images": ["https://res.cloudinary.com/.../foto.jpg"],
  "user": { "_id": "65e...", "username": "sofia_agente", "phone": "+54 9 11 5555 0101" },
  "createdAt": "2026-12-15T12:00:00.000Z",
  "updatedAt": "2026-12-15T12:00:00.000Z"
}
```

Enums:
- `operation`: `venta` | `alquiler`
- `propertyType`: `casa` | `departamento` | `ph` | `terreno` | `local` | `oficina` | `campo` | `cochera`
- `currency`: `USD` | `ARS`
- `amenities`: `pileta` | `jardin` | `balcon` | `parrilla` | `seguridad` | `ascensor` | `aire_acondicionado` | `amoblado` | `apto_credito` | `apto_profesional`

> El email del anunciante **no** se expone en el listado ni en el detalle.

### `GET /api/properties` (público)

| Param | Tipo | Default | Reglas |
|-------|------|---------|--------|
| `search` | string | — | Busca en título, descripción, ubicación y dirección (regex escapada, case-insensitive) |
| `page` | int | 1 | ≥ 1 |
| `limit` | int | 12 | 1–50 |
| `sort` | enum | `-createdAt` | `createdAt`, `-createdAt`, `price`, `-price` |
| `operation` | enum | — | `venta` / `alquiler` |
| `propertyType` | enum | — | tipos válidos |
| `currency` | enum | — | `USD` / `ARS` |
| `minPrice` / `maxPrice` | number | — | ≥ 0; `maxPrice >= minPrice` |
| `bedrooms` / `bathrooms` | int | — | ≥ 0 (filtra “X o más”) |
| `amenities` | string CSV | — | Debe incluirlas todas (`$all`) |
| `featured` | boolean | — | `true` / `false` |
| `ids` | string CSV | — | Hasta 50 ObjectIds de 24 hex (usado por Favoritos) |

Respuesta: `{ items: [...], total, page, limit, totalPages }`. `totalPages` mínimo 1.

### `GET /api/properties/mine` 🔒 `admin` | `inmobiliario`
Devuelve `{ items: [...], total }` con las propiedades cuyo dueño es el usuario del token (orden `-createdAt`). Un `invitado` recibe `403`.

### `GET /api/properties/:id` (público)
`200` con la propiedad, `400` si el id no es un ObjectId válido, `404` si no existe.

### `POST /api/properties` 🔒 `admin` | `inmobiliario`
```json
{
  "title": "Casa en Palermo",
  "description": "Casa luminosa de tres ambientes con patio y parrilla.",
  "operation": "venta",
  "propertyType": "casa",
  "currency": "USD",
  "price": 250000,
  "expenses": 0,
  "bedrooms": 3,
  "bathrooms": 2,
  "parking": 1,
  "area": 180,
  "location": "Palermo, CABA",
  "address": "Gorriti 4800",
  "whatsapp": "+54 9 11 5555 0101",
  "amenities": ["jardin", "parrilla"],
  "featured": false,
  "images": ["https://res.cloudinary.com/.../foto.jpg"]
}
```
Reglas: `title` 5–120, `description` 20–2000, `location` 3–120, `price` 0–1e9, `expenses` ≥ 0, `bedrooms`/`bathrooms` enteros 0–50, `parking` 0–50, `area` 0–100000, `whatsapp` opcional, `images` 0–10 URLs `http(s)` válidas. Campos opcionales tienen defaults (`operation=venta`, `propertyType=departamento`, `currency=USD`, `parking=0`, `expenses=0`, `area=0`, `amenities=[]`, `featured=false`). `user`, `_id`, `__v` y cualquier campo extra se ignoran. `201` con la propiedad creada.

### `PUT /api/properties/:id` 🔒 `admin` | dueño
Mismo esquema que `POST`. `200` con la propiedad actualizada; `403` si un `inmobiliario` intenta editar una propiedad ajena; `404` si no existe.

### `DELETE /api/properties/:id` 🔒 `admin` | dueño
`204` sin cuerpo; `403`/`404` según corresponda.

---

## Uploads (Cloudinary)

### `GET /api/uploads/status` (público)
```json
{
  "configured": true,
  "provider": "cloudinary",
  "folder": "atelier-inmobiliario/propiedades",
  "maxBytes": 8388608,
  "allowedFormats": ["jpg", "jpeg", "png", "webp"]
}
```

### `POST /api/uploads/signature` 🔒 `admin` | `inmobiliario`
- `200`: `{ provider, cloudName, apiKey, timestamp, signature, folder, maxBytes, allowedFormats }`. Nunca incluye el API Secret.
- `503` `UPLOAD_NOT_CONFIGURED` si faltan `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` o `CLOUDINARY_API_SECRET`.

El frontend envía un `POST` multipart a `https://api.cloudinary.com/v1_1/<cloudName>/image/upload` con `file`, `api_key`, `timestamp`, `signature` y `folder`. Cloudinary devuelve `secure_url`, que se guarda en `images`.

---

## Rate limits y CORS

| Scope | Límite por defecto |
|-------|--------------------|
| Global `/api` | 300 req / 15 min / IP (excluye `/api/health`) |
| `/api/auth/*` | 10 intentos fallidos / 15 min / IP (`AUTH_RATE_LIMIT_MAX`) |

`app.set('trust proxy', 1)` para IP real detrás de Vercel. CORS por allowlist `CORS_ORIGINS` (lista separada por comas, sin barra final); requests sin `Origin` (curl, health checks) permitidos. Body JSON limitado a `100kb`; JSON inválido → `400`, body excedido → `413`.
