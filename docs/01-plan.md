# Plan de implementación y mejora

> Documento vivo. Cada fase tiene objetivo, tareas, entregables y criterios de aceptación.
> Estado global (2026-12-15): **Fases 0, 1, 2 y 3 completadas**; Fase 4 mayormente completada (favoritos, Cloudinary, filtros, perfil); Fase 5 parcial (CI, Dependabot, seguridad de GitHub). Ver `docs/08-estado-final.md`.

## 1. Principios

- **Una sola fuente de verdad.** Un backend, un entrypoint, un cliente HTTP, un esquema de roles.
- **Seguridad primero.** Ninguna funcionalidad nueva hasta cerrar los críticos.
- **Cambios pequeños y verificables.** Cada fase termina con build/instalación reproducible.
- **Documentación como parte del entregable**, no como tarea posterior.
- **Diseño intencional.** La UI sigue una dirección editorial fuerte (ver `docs/06-ui-design.md` y `docs/ux-research.md`).

## 2. Decisiones de arquitectura

| Tema | Decisión | Motivo |
|------|----------|--------|
| Stack | Mantener MERN + Vite + Tailwind | Migrar a TypeScript ahora agrega riesgo sin beneficio inmediato. |
| Backend | Unificar en `app.js` (`createApp`) + `server.js` + `serverless.js` + `api/[...path].js` | Elimina la duplicación C6 entre local y serverless. |
| Validación | `zod` 4 en el borde (`req.validated`) | Errores 400 claros, coerción de query y esquemas reutilizables. |
| Auth | JWT Bearer de 7 días + `helmet` + rate limit + roles server-side con recarga de usuario | Simple para portafolio; cookies httpOnly quedan como deuda documentada. |
| Roles | `admin`, `inmobiliario`, `invitado`. El registro público **siempre** crea `invitado` | Cierra C2 (escalada de privilegios). |
| Persistencia local | MongoDB Atlas en producción; `mongodb-memory-server` para demo local y tests | Clonar y correr sin instalar Mongo/Docker. |
| Deploy | Frontend Vercel (SPA) + Backend Vercel Functions + Atlas | Ya elegido por el autor; documentado y reproducible. |
| Estilos | Tailwind 4 + tokens CSS + Fraunces/Instrument Sans | Identidad editorial + portal, sin dependencias de carrusel. |
| Imágenes | Subida firmada directa a Cloudinary (plan gratuito) con fallback por URL | Serverless-friendly y sin exponer el API Secret. |
| Tests | `node:test` + `supertest` + `mongodb-memory-server`, Vitest + RTL, Playwright | Cobertura de API, componentes y flujos reales desktop/mobile. |

---

## 3. Fases

### Fase 0 — Contención de seguridad (P0)

**Objetivo:** dejar de filtrar credenciales y cerrar las vulnerabilidades explotables.

- [x] Documentar el incidente de secretos y checklist de rotación (`docs/04-seguridad.md`).
- [x] Eliminar `.env.vercel.local`, `.vercel/`, `_index.ts.bak`, `bun.lockb` y `frontend/dist` del control de versiones.
- [x] `.gitignore` completo (env, build, logs, tests, editor, Vercel, OS).
- [x] Crear `.env.example` para backend y frontend.
- [x] Registro público fuerza rol `invitado`.
- [x] Login deja de devolver el hash de contraseña.
- [x] Quitar log de credenciales en login.
- [x] Purgar el historial de Git con `git-filter-repo` + force-push (backup local previo).
- [ ] **Acción humana:** rotar `MONGO_URI` (Atlas) y el `JWT_SECRET` de Vercel; revocar token OIDC. Resolver alerta de secret scanning #1 como `revoked`.

**Criterio de aceptación:** `git ls-files` no contiene secretos; un registro con `role: "admin"` devuelve un usuario `invitado`; historial sin `.env`. ✅ (pendiente solo la rotación humana).

---

### Fase 1 — Backend único, verificable y desplegable (P0)

**Objetivo:** unificar la API y que el contrato coincida con el frontend.

- [x] `app.js` con middlewares (helmet, CORS por allowlist, JSON limitado a 100kb, morgan, rate limit, 404, error handler).
- [x] `server.js` solo conecta DB y escucha; apagado ordenado.
- [x] `api/index.js` y `api/[...path].js` como adaptadores serverless que importan la misma app.
- [x] Rutas completas: `GET /properties`, `GET /properties/mine`, `GET /properties/:id`, `POST`, `PUT`, `DELETE`.
- [x] Autorización por recurso (dueño o admin).
- [x] Validación con `zod` 4 y errores 400 consistentes con `details`.
- [x] Paginación, búsqueda escapada, filtros (operación, tipo, moneda, precio, dormitorios, baños, amenities, destacadas, ids) y orden.
- [x] Seeder ESM idempotente con usuarios demo y 12 propiedades; modo `dev:demo` con MongoDB en memoria.
- [x] Health check `GET /api/health`; CORS configurable por `CORS_ORIGINS`; uploads Cloudinary con firma.
- [x] Perfil editable (`PATCH /auth/me`) y cambio de contraseña.
- [x] Dependencias depuradas y `engines.node >= 22.12`.

**Criterio de aceptación:** `node --check`/ESLint sin errores, backend arranca con `.env` válido o en modo demo, y todos los endpoints responden según `docs/03-api.md`. ✅

---

### Fase 2 — Frontend reproducible + rediseño (P0/P1)

**Objetivo:** que `npm ci && npm run build` funcione desde cero y elevar la calidad visual.

- [x] Corregir matriz de dependencias (Vite 8 + React 19, sin paquetes de backend, sin carrusel pesado).
- [x] `index.html` estándar en la raíz de Vite y Tailwind 4 con `@tailwindcss/vite`.
- [x] Cliente Axios único con `baseURL` normalizada e interceptor 401.
- [x] Servicios por dominio (`authService`, `propertyService`, `uploadService`).
- [x] `AuthContext` con persistencia, restauración y cierre por token vencido; `FavoritesContext` y `ToastContext`.
- [x] Catálogo, detalle y favoritos públicos; crear/editar solo para roles habilitados.
- [x] Página de detalle con galería/lightbox, CTA WhatsApp, Google Maps y similares.
- [x] Página 404, estados de carga/error/vacío, feedback con toasts, diálogos accesibles.
- [x] Rediseño completo híbrido editorial + portal según `docs/06-ui-design.md` y `docs/ux-research.md`.
- [x] Wizard de publicación en 3 pasos con borrador local, validación Zod y subida Cloudinary/URL.
- [x] Accesibilidad: skip link, labels, foco visible, `aria-*`, focus trap, `prefers-reduced-motion`.
- [x] Imágenes con `loading="lazy"`, `aspect-ratio` y fallback.
- [x] Pantallas/estados de carga entre pantallas: loader inline inicial, `LoadingScreen` para rutas lazy y sesión, barra de progreso de navegación, skeletons + `LoadingBar` por pantalla y `LoadingOverlay` en envíos de formularios.

**Criterio de aceptación:** instalación limpia y `npm run build` exitoso; flujos registro → login → crear → editar → eliminar → logout verificados por E2E. ✅

---

### Fase 3 — Calidad y pruebas (P1)

- [x] Tests de integración de API (`node:test` + `supertest` + `mongodb-memory-server`): 50 tests (auth, CRUD, permisos, validaciones, uploads, seed, rate limit).
- [x] Tests de componentes críticos (React Testing Library) para `PropertyCard`, `Login`, `Register`, `PropertyFormPage` y estados de carga (41 tests frontend).
- [x] ESLint en ambos paquetes; script `npm run lint`.
- [x] GitHub Actions: install → lint → test → build → audit → E2E (`.github/workflows/ci.yml`).
- [x] `npm audit --audit-level=high` en CI.
- [x] Cobertura backend ~97 % (controllers al 100 % de líneas). E2E Playwright: 15 tests desktop + mobile (incluye estados de carga con API demorada).

**Criterio de aceptación:** pipeline verde en `main`. ✅

---

### Fase 4 — Producto y experiencia (P2)

- [x] Favoritos en el navegador (`localStorage`, sincronización entre pestañas y página propia). Favoritos por usuario en DB queda como mejora futura.
- [x] Subida real de imágenes con Cloudinary (firma desde backend, plan gratuito, límite 10 imágenes / 8 MB), con fallback por URL.
- [x] Filtros avanzados server-side: operación, tipo, moneda, rango de precio, dormitorios, baños, comodidades, destacadas, orden, paginación, búsqueda y `ids`.
- [x] Perfil editable (username, teléfono, bio y cambio de contraseña).
- [ ] Panel de administración de usuarios y roles (hoy los roles se gestionan en DB/seeder).
- [ ] Soft delete + papelera para propiedades.
- [ ] SEO: metadatos por propiedad, `sitemap.xml`, Open Graph (hay metas base en `index.html` y títulos dinámicos).
- [ ] i18n (es/en) si el objetivo es portafolio internacional.

**Criterio de aceptación:** cada feature incluye API documentada, UI y tests. ✅ en lo implementado.

---

### Fase 5 — Operación y madurez (P3)

- [ ] Cookies httpOnly + refresh tokens y CSRF.
- [ ] Observabilidad: logs estructurados (`pino`), Sentry, uptime check.
- [ ] Backups de Atlas y prueba de restauración documentada.
- [ ] Docker Compose para desarrollo local (reemplazado por `dev:demo` con MongoDB en memoria).
- [ ] Migración a TypeScript (opcional, incremental por módulos).
- [ ] Accesibilidad auditada con axe/Lighthouse ≥ 95 (checklist manual en `docs/07-testing.md`).
- [x] Revisión de dependencias automatizada: Dependabot semanal agrupado (`.github/dependabot.yml`), security updates + secret scanning + push protection activos, `npm audit` en CI y 0 vulnerabilidades.

---

## 4. Matriz de riesgos

| Riesgo | Prob. | Impacto | Mitigación |
|--------|-------|---------|------------|
| Rotar credenciales rompe el deploy | Media | Alto | Actualizar variables en Vercel/Atlas en una ventana controlada y probar health check. |
| Purga de historial afecta clones | Media | Medio | Backup local en bundle; avisar y forzar reclonado. |
| Regresiones al rediseñar | Media | Medio | Tests unitarios + E2E desktop/mobile en CI. |
| Límites gratuitos de Atlas/Vercel/Cloudinary | Baja | Medio | Documentar cuotas; demo local con Mongo en memoria; fallback de imágenes por URL. |
| Alerta de secret scanning por commit viejo cacheado en PR #1 | Alta | Medio | Rotar credencial Atlas; resolver alerta como revoked; pedir purga a GitHub Support. |

## 5. Definition of Done (por tarea)

1. Código implementado y revisado.
2. Sin secretos ni `console.log` de datos sensibles.
3. Documentación actualizada (`readme.md`, `docs/`).
4. Build/instalación reproducible.
5. Flujo probado manualmente o con test automatizado.
6. Sin nuevas vulnerabilidades altas (`npm audit`).
