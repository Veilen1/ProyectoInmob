# Testing y QA

## 1. Estrategia implementada

| Nivel | Herramienta | Alcance | Cantidad |
|-------|-------------|---------|----------|
| Unitario backend | `node:test` | Serializers, filtros, escapeRegex, validadores Zod, Cloudinary, datos demo, ApiError | incluidos en 50 |
| IntegraciÃ³n API | `node:test` + `supertest` + `mongodb-memory-server` | Auth, perfil, roles, CRUD, permisos, filtros, paginaciÃ³n, uploads, seed, rate limit, errores | 50 tests backend |
| Componentes / unidades frontend | Vitest + React Testing Library + jsdom | Formato, filtros de URL, formulario Zod, servicios, PropertyCard, Login, Registro, wizard de propiedad | 38 tests |
| E2E | Playwright (Chromium desktop + Pixel 7) | CatÃ¡logo, filtros, detalle, galerÃ­a, favoritos, 404, mobile, registro, login, wizard con borrador, ediciÃ³n, borrado, admin | 11 tests |
| CI | GitHub Actions | lint + tests + coverage + build + audit + E2E en cada push/PR | `.github/workflows/ci.yml` |

## 2. Comandos

```bash
# Desde la raÃ­z del repo
npm run install:all

npm run lint                 # ESLint backend + frontend
npm test                     # 50 backend + 38 frontend
npm run test:coverage        # cobertura de ambos
npm run test:e2e             # build frontend + 11 E2E Playwright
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

`npm run test:e2e` compila el frontend (`vite build`) y Playwright levanta automÃ¡ticamente:
1. `backend/scripts/dev-demo.js` en `http://127.0.0.1:3100` con `mongodb-memory-server` y seed demo (sin Atlas).
2. `vite preview` del build en `http://127.0.0.1:5173` con proxy `/api` al backend.

`mongodb-memory-server` descarga el binario de MongoDB la primera vez (~90 s); luego queda cacheado.

## 3. Cobertura

- Backend (`npm --prefix backend run test:coverage`): **~94 % lÃ­neas** en controllers, services, utils, validators y middleware. `controllers/authController.js`, `propertyController.js` y `uploadController.js` al 100 % de lÃ­neas.
- Frontend (`npm --prefix frontend run test:coverage`): lÃ³gica de `lib/`, servicios de auth/propiedades/uploads, contexts, PropertyCard, Login, Registro y PropertyFormPage. El reporte HTML queda en `frontend/coverage/`.

## 4. QuÃ© cubren los tests

### Backend
- **Auth**: registro fuerza `invitado` aunque envÃ­en `role: admin`; duplicados; validaciones 400 con `details`; login (hash nunca expuesto); token invÃ¡lido/vencido/cuenta eliminada; rol recargado desde DB; `PATCH /me` (username, phone, bio, cambio de contraseÃ±a con verificaciÃ³n de actual); logout.
- **Propiedades**: listado pÃºblico sin email del anunciante; bÃºsqueda con regex escapada (`(especial) .*`); filtros combinados; orden; paginaciÃ³n; parÃ¡metros invÃ¡lidos 400; detalle 200/400/404; POST/PUT/DELETE con matriz de permisos (`invitado` 403, dueÃ±o OK, otro inmobiliario 403, admin OK); `GET /mine`; `user` no puede falsearse desde el body.
- **Uploads**: estado de configuraciÃ³n; 401/403/503; firma vÃ¡lida verificada contra `cloudinary.utils.api_sign_request`; secreto nunca presente en la respuesta.
- **Seed**: idempotencia (correr dos veces deja 4 usuarios y 12 propiedades), login demo, datos vÃ¡lidos contra Zod.
- **App**: health, 404 JSON, JSON mal formado 400, payload > 100kb 413, CORS allowlist, rate limit 429, headers de seguridad.
- **Unitarios**: serializers, `buildPropertyFilter`, `escapeRegex`, validadores, `ApiError`, Cloudinary, consistencia de datos demo.

### Frontend
- **lib**: `formatPrice`, `formatRelativeDate`, `buildSpecs`, optimizaciÃ³n de URLs Unsplash/Cloudinary, WhatsApp, Google Maps, parser/serializer de filtros URL, conteo de filtros activos, chips, params API, validaciÃ³n y conversiÃ³n del formulario de propiedad, borradores, `apiError`, validaciÃ³n de archivos.
- **uploadService**: firma â†’ POST a Cloudinary con `FormData`; errores de Cloudinary/red; validaciÃ³n previa.
- **PropertyCard**: jerarquÃ­a de datos, expensas/alquiler, favoritos con persistencia y toast, fallback de imagen.
- **Login / Registro**: validaciÃ³n cliente, login con token + redirecciÃ³n `next` segura (sin open redirect), errores 401/duplicado, registro con auto-login, mostrar/ocultar contraseÃ±a.
- **PropertyFormPage**: bloqueo por validaciÃ³n, flujo completo de 3 pasos con URL de imagen y creaciÃ³n, borrador restaurado, ediciÃ³n con permisos, estado sin permiso para invitados.

### E2E (Playwright)
- `public.spec.js`: home con selecciÃ³n real; bÃºsqueda desde home â†’ URL del catÃ¡logo; filtros/orden/paginaciÃ³n/chips/limpiar/vacÃ­o; detalle con ficha, galerÃ­a + lightbox teclado, WhatsApp, Google Maps, favoritos persistentes; 404 y propiedad inexistente; `@mobile`: menÃº accesible, bottom sheet de filtros y barra inferior de contacto.
- `auth-publish.spec.js`: registro â†’ invitado con lÃ­mites de rol â†’ logout; ruta protegida â†’ login â†’ vuelta al destino; inmobiliaria publica con wizard (validaciÃ³n, fotos por URL, vista previa), edita, cancela/confirma borrado y verifica 404; borrador que persiste al recargar.
- `admin.spec.js`: admin edita y elimina una propiedad de otra cuenta creada vÃ­a API.

## 5. Checklist manual de release (complementa la automatizaciÃ³n)

- [ ] `npm run lint && npm test && npm run test:e2e && npm run audit` en verde.
- [ ] Probar con Cloudinary configurado: subir JPG/PNG/WebP, reordenar, portada, quitar imagen y publicar.
- [ ] Verificar en Vercel: health check, CORS del dominio real, login, crear/editar/borrar.
- [ ] Revisar accesibilidad con teclado (skip link, menÃº mÃ³vil, diÃ¡logos, lightbox, wizard) y `prefers-reduced-motion`.
- [ ] Lighthouse mobile en producciÃ³n (objetivo Performance â‰¥ 90, A11y/BP/SEO â‰¥ 95).
- [ ] Confirmar rotaciÃ³n de credenciales y que el `JWT_SECRET` de Vercel es el nuevo.

