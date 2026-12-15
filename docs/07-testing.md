# Testing y QA

## 1. Estrategia implementada

| Nivel | Herramienta | Alcance | Cantidad |
|-------|-------------|---------|----------|
| Unitario backend | `node:test` | Serializers, filtros, escapeRegex, validadores Zod, Cloudinary, datos demo, ApiError | incluidos en 50 |
| Integración API | `node:test` + `supertest` + `mongodb-memory-server` | Auth, perfil, roles, CRUD, permisos, filtros, paginación, uploads, seed, rate limit, errores | 50 tests backend |
| Componentes / unidades frontend | Vitest + React Testing Library + jsdom | Formato, filtros de URL, formulario Zod, servicios, PropertyCard, Login, Registro, wizard de propiedad, estados de carga | 41 tests |
| E2E | Playwright (Chromium desktop + Pixel 7) | Catálogo, filtros, detalle, galería, favoritos, 404, mobile, registro, login, wizard con borrador, edición, borrado, admin, estados de carga con API demorada | 15 tests |
| CI | GitHub Actions | lint + tests + coverage + build + audit + E2E en cada push/PR | `.github/workflows/ci.yml` |

## 2. Comandos

```bash
# Desde la raíz del repo
npm run install:all

npm run lint                 # ESLint backend + frontend
npm test                     # 50 backend + 41 frontend
npm run test:coverage        # cobertura de ambos
npm run test:e2e             # build frontend + 15 E2E Playwright (puertos 3100/5199)
npm run audit                # npm audit en backend, frontend y e2e
```

Individuales:

```bash
npm --prefix backend test
npm --prefix backend run test:coverage
npm --prefix frontend test
npm --prefix frontend run test:coverage
npm --prefix e2e test -- tests/public.spec.js
```

### Requisitos para E2E

```bash
cd e2e
npx playwright install chromium   # primera vez (descarga Chromium)
```

`npm run test:e2e` compila el frontend (`vite build`) y Playwright levanta automáticamente:
1. `backend/scripts/dev-demo.js` en `http://127.0.0.1:3100` con `mongodb-memory-server` y seed demo (sin Atlas).
2. `vite preview` del build en `http://127.0.0.1:5199` con proxy `/api` al backend.

Los servidores E2E usan `reuseExistingServer: false` y puertos dedicados para no chocar con los servidores de desarrollo (3000/5173).

`mongodb-memory-server` descarga el binario de MongoDB la primera vez (~90 s); luego queda cacheado.

## 3. Cobertura

- Backend (`npm --prefix backend run test:coverage`): **~97 % líneas** en controllers, services, utils, validators y middleware. `controllers/authController.js`, `propertyController.js` y `uploadController.js` al 100 % de líneas.
- Frontend (`npm --prefix frontend run test:coverage`): cobertura sobre `lib/`, servicios de auth/propiedades/uploads, contexts, PropertyCard, Login, Registro y PropertyFormPage (~50 % líneas global; el resto de las páginas está cubierto por E2E). El reporte HTML queda en `frontend/coverage/`.

## 4. Qué cubren los tests

### Backend
- **Auth**: registro fuerza `invitado` aunque envíen `role: admin`; duplicados; validaciones 400 con `details`; login (hash nunca expuesto); token inválido/vencido/cuenta eliminada; rol recargado desde DB; `PATCH /me` (username, phone, bio, cambio de contraseña con verificación de actual); logout.
- **Propiedades**: listado público sin email del anunciante; búsqueda con regex escapada (`(especial) .*`); filtros combinados; orden; paginación; parámetros inválidos 400; detalle 200/400/404; POST/PUT/DELETE con matriz de permisos (`invitado` 403, dueño OK, otro inmobiliario 403, admin OK); `GET /mine`; `user` no puede falsearse desde el body.
- **Uploads**: estado de configuración; 401/403/503; firma válida verificada contra `cloudinary.utils.api_sign_request`; secreto nunca presente en la respuesta.
- **Seed**: idempotencia (correr dos veces deja 4 usuarios y 12 propiedades), login demo, datos válidos contra Zod.
- **App**: health, 404 JSON, JSON mal formado 400, payload > 100kb 413, CORS allowlist, rate limit 429, headers de seguridad.
- **Unitarios**: serializers, `buildPropertyFilter`, `escapeRegex`, validadores, `ApiError`, Cloudinary, consistencia de datos demo.

### Frontend
- **lib**: `formatPrice`, `formatRelativeDate`, `buildSpecs`, optimización de URLs Unsplash/Cloudinary, WhatsApp, Google Maps, parser/serializer de filtros URL, conteo de filtros activos, chips, params API, validación y conversión del formulario de propiedad, borradores, `apiError`, validación de archivos.
- **uploadService**: firma → POST a Cloudinary con `FormData`; errores de Cloudinary/red; validación previa.
- **PropertyCard**: jerarquía de datos, expensas/alquiler, favoritos con persistencia y toast, fallback de imagen.
- **Login / Registro**: validación cliente, login con token + redirección `next` segura (sin open redirect), errores 401/duplicado, registro con auto-login, mostrar/ocultar contraseña.
- **PropertyFormPage**: bloqueo por validación, flujo completo de 3 pasos con URL de imagen y creación, borrador restaurado, edición con permisos, estado sin permiso para invitados.
- **Estados de carga**: `LoadingScreen`, `LoadingBar` y `LoadingOverlay` renderizan `role="status"`, `aria-busy` y textos accesibles.

### E2E (Playwright)
- `public.spec.js`: home con selección real; búsqueda desde home → URL del catálogo; filtros/orden/paginación/chips/limpiar/vacío; detalle con ficha, galería + lightbox teclado, WhatsApp, Google Maps, favoritos persistentes; 404 y propiedad inexistente; `@mobile`: menú accesible, bottom sheet de filtros y barra inferior de contacto.
- `auth-publish.spec.js`: registro → invitado con límites de rol → logout; ruta protegida → login → vuelta al destino; inmobiliaria publica con wizard (validación, fotos por URL, vista previa), edita, cancela/confirma borrado y verifica 404; borrador que persiste al recargar.
- `admin.spec.js`: admin edita y elimina una propiedad de otra cuenta creada vía API.
- `loading.spec.js`: loader inline en el HTML inicial; catálogo con API demorada (barra “Buscando propiedades…” + skeletons); detalle con “Cargando propiedad…”; overlay “Ingresando…” durante login con API demorada.

## 5. Checklist manual de release (complementa la automatización)

- [ ] `npm run lint && npm test && npm run test:e2e && npm run audit` en verde.
- [ ] Probar con Cloudinary configurado: subir JPG/PNG/WebP, reordenar, portada, quitar imagen y publicar.
- [ ] Verificar en Vercel: health check, CORS del dominio real, login, crear/editar/borrar.
- [ ] Revisar accesibilidad con teclado (skip link, menú móvil, diálogos, lightbox, wizard) y `prefers-reduced-motion`.
- [ ] Lighthouse mobile en producción (objetivo Performance ≥ 90, A11y/BP/SEO ≥ 95).
- [ ] Confirmar rotación de credenciales y que el `JWT_SECRET` de Vercel es el nuevo.
