# Plan de implementaciÃ³n y mejora

> Documento vivo. Cada fase tiene objetivo, tareas, entregables y criterios de aceptaciÃ³n.
> Estado global (2026-12-15): **Fases 0, 1, 2 y 3 completadas**; Fase 4 mayormente completada (favoritos, Cloudinary, filtros, perfil); Fase 5 parcial (CI, Dependabot, seguridad de GitHub). Ver `docs/08-estado-final.md`.

## 1. Principios

- **Una sola fuente de verdad.** Un backend, un entrypoint, un cliente HTTP, un esquema de roles.
- **Seguridad primero.** Ninguna funcionalidad nueva hasta cerrar los crÃ­ticos.
- **Cambios pequeÃ±os y verificables.** Cada fase termina con build/instalaciÃ³n reproducible.
- **DocumentaciÃ³n como parte del entregable**, no como tarea posterior.
- **DiseÃ±o intencional.** La UI sigue `SKILLS.md` (direcciÃ³n editorial, no plantilla genÃ©rica).

## 2. Decisiones de arquitectura

| Tema | DecisiÃ³n | Motivo |
|------|----------|--------|
| Stack | Mantener MERN + Vite + Tailwind | Ya funciona; migrar a TypeScript ahora agrega riesgo sin beneficio inmediato. |
| Backend | Unificar en `app.js` + `server.js` + `api/index.js` (adaptador serverless) | Elimina la duplicaciÃ³n C6. |
| ValidaciÃ³n | `zod` en el borde (controllers) | Errores 400 claros y esquemas reutilizables. |
| Auth | JWT Bearer de 7 dÃ­as + `helmet` + rate limit + roles server-side | Simple para portafolio; cookies httpOnly quedan como fase 5. |
| Roles | `admin`, `inmobiliario`, `invitado`. El registro pÃºblico **siempre** crea `invitado` | Cierra C2. |
| Persistencia local | MongoDB Atlas (entorno demo) o `mongodb-memory-server` para tests | No requiere instalaciÃ³n local de Mongo. |
| Deploy | Frontend Vercel (SPA) + Backend Vercel Functions + Atlas | Ya elegido por el autor; documentado y reproducible. |
| Estilos | Tailwind 3 + tokens CSS + tipografÃ­as Fraunces/Instrument Sans | Cumple `SKILLS.md`, mantiene velocidad. |
| Tests | `node:test` + `supertest` (fase 3) | Sin framework extra. |

---

## 3. Fases

### Fase 0 â€” ContenciÃ³n de seguridad (P0)

**Objetivo:** dejar de filtrar credenciales y cerrar las vulnerabilidades explotables.

- [x] Documentar el incidente de secretos y checklist de rotaciÃ³n (`docs/04-seguridad.md`).
- [x] Eliminar `.env.vercel.local`, `.vercel/`, `_index.ts.bak`, `bun.lockb` del control de versiones.
- [x] `.gitignore` completo (env, build, logs, editor, Vercel, OS).
- [x] Crear `.env.example` para backend y frontend.
- [x] Registro pÃºblico fuerza rol `invitado`.
- [x] Login deja de devolver el hash de contraseÃ±a.
- [x] Quitar log de credenciales en login.
- [ ] **AcciÃ³n humana:** rotar `MONGO_URI` y `JWT_SECRET`; revocar token OIDC.
- [ ] **AcciÃ³n humana:** purgar historial con `git filter-repo` (procedimiento en el doc de seguridad).

**Criterio de aceptaciÃ³n:** `git ls-files` no contiene secretos; un registro con `role: "admin"` devuelve un usuario `invitado`.

---

### Fase 1 â€” Backend Ãºnico, verificable y desplegable (P0)

**Objetivo:** unificar la API y que el contrato coincida con el frontend.

- [x] `app.js` con middlewares (helmet, CORS por allowlist, JSON limitado, morgan, rate limit, 404, error handler).
- [x] `server.js` solo conecta DB y escucha; apagado ordenado.
- [x] `api/index.js` como adaptador serverless que importa la misma app.
- [x] Rutas completas: `GET /properties`, `GET /properties/:id`, `POST`, `PUT`, `DELETE`.
- [x] AutorizaciÃ³n por recurso (dueÃ±o o admin).
- [x] ValidaciÃ³n con `zod` y errores 400 consistentes.
- [x] PaginaciÃ³n, bÃºsqueda y orden en `GET /properties`.
- [x] Seeder reescrito en ESM con usuario demo y propiedades.
- [x] Health check `GET /api/health`.
- [x] CORS configurable por `CORS_ORIGINS`.
- [x] Dependencias depuradas y `engines.node >= 20`.

**Criterio de aceptaciÃ³n:** `node --check` en todos los archivos, backend arranca con `.env` vÃ¡lido y los 5 endpoints responden segÃºn `docs/03-api.md`.

---

### Fase 2 â€” Frontend reproducible + rediseÃ±o (P0/P1)

**Objetivo:** que `npm ci && npm run build` funcione desde cero y elevar la calidad visual.

- [x] Corregir matriz de dependencias (Vite 6, sin paquetes de backend, sin carrusel pesado).
- [x] `index.html` estÃ¡ndar en la raÃ­z de Vite.
- [x] Cliente Axios Ãºnico con `baseURL` normalizada e interceptor 401.
- [x] Servicios por dominio (`authService`, `propertyService`).
- [x] `AuthContext` con persistencia, restauraciÃ³n y cierre por token vencido.
- [x] Rutas pÃºblicas para explorar propiedades; crear/editar solo para roles habilitados.
- [x] PÃ¡gina de detalle de propiedad.
- [x] PÃ¡gina 404, estados de carga/error/vacÃ­o, feedback con toasts.
- [x] RediseÃ±o completo segÃºn `SKILLS.md` (ver `docs/06-ui-design.md`).
- [x] Accesibilidad: labels, foco visible, `aria-*`, `prefers-reduced-motion`.
- [x] ImÃ¡genes con `loading="lazy"` y fallback.

**Criterio de aceptaciÃ³n:** instalaciÃ³n limpia y `npm run build` exitoso; flujo registro â†’ login â†’ crear â†’ editar â†’ eliminar â†’ logout sin errores de consola.

---

### Fase 3 â€” Calidad y pruebas (P1)

- [x] Tests de integraciÃ³n de API (`node:test` + `supertest` + `mongodb-memory-server`): 50 tests (auth, CRUD, permisos, validaciones, uploads, seed, rate limit).
- [x] Tests de componentes crÃ­ticos (React Testing Library) para `PropertyCard`, `Login`, `Register` y `PropertyFormPage` (38 tests frontend).
- [x] ESLint en ambos paquetes; script `npm run lint`.
- [x] GitHub Actions: install â†’ lint â†’ test â†’ build â†’ audit â†’ E2E (`.github/workflows/ci.yml`).
- [x] `npm audit --audit-level=high` en CI.
- [x] Cobertura backend ~97 % (controllers al 100 % de lÃ­neas). E2E Playwright: 11 tests desktop + mobile.

**Criterio de aceptaciÃ³n:** pipeline verde en un PR de prueba.

---

### Fase 4 â€” Producto y experiencia (P2)

- [x] Favoritos en el navegador (`localStorage`, sincronizaciÃ³n entre pestaÃ±as y pÃ¡gina propia). Favoritos por usuario en DB queda como mejora futura.
- [x] Subida real de imÃ¡genes con Cloudinary (firma desde backend, plan gratuito, lÃ­mite 10 imÃ¡genes / 8 MB), con fallback por URL.
- [x] Filtros avanzados server-side: operaciÃ³n, tipo, moneda, rango de precio, dormitorios, baÃ±os, comodidades, destacadas, orden, paginaciÃ³n, bÃºsqueda y `ids`.
- [x] Perfil editable (username, telÃ©fono, bio y cambio de contraseÃ±a).
- [ ] Panel de administraciÃ³n de usuarios y roles (hoy los roles se gestionan en DB/seeder).
- [ ] Soft delete + papelera para propiedades.
- [ ] SEO: metadatos por propiedad, `sitemap.xml`, Open Graph (hay metas base en `index.html` y tÃ­tulos dinÃ¡micos).
- [ ] i18n (es/en) si el objetivo es portafolio internacional.

**Criterio de aceptaciÃ³n:** cada feature incluye API documentada, UI y tests.

---

### Fase 5 â€” OperaciÃ³n y madurez (P3)

- [ ] Cookies httpOnly + refresh tokens y CSRF.
- [ ] Observabilidad: logs estructurados (`pino`), Sentry, uptime check.
- [ ] Backups de Atlas y prueba de restauraciÃ³n documentada.
- [ ] Docker Compose para desarrollo local (frontend, backend, mongo).
- [ ] MigraciÃ³n a TypeScript (opcional, incremental por mÃ³dulos).
- [ ] Accesibilidad auditada con axe/Lighthouse â‰¥ 95.
- [x] RevisiÃ³n de dependencias automatizada: Dependabot semanal agrupado (`.github/dependabot.yml`), security updates + secret scanning + push protection activos, `npm audit` en CI y 0 vulnerabilidades.

---

## 4. Cronograma sugerido

| Semana | Foco | Resultado |
|--------|------|-----------|
| 1 | Fase 0 + rotaciÃ³n de secretos | Repo limpio, cuentas seguras |
| 2 | Fase 1 | API Ãºnica, documentada y desplegable |
| 3 | Fase 2 | Frontend reproducible + rediseÃ±o |
| 4 | Fase 3 | Tests y CI verdes |
| 5â€“6 | Fase 4 (2â€“3 features) | Producto demostrable |
| 7 | Fase 5 | OperaciÃ³n y auditorÃ­a final |

> Estimaciones para trabajo part-time. Las fases 0â€“2 son requisito para mostrar el proyecto en un portafolio.

## 5. Matriz de riesgos

| Riesgo | Prob. | Impacto | MitigaciÃ³n |
|--------|-------|---------|------------|
| Rotar credenciales rompe el deploy | Media | Alto | Actualizar variables en Vercel/Atlas en una ventana controlada y probar health check. |
| Purga de historial afecta clones | Media | Medio | Avisar, hacer backup, forzar push coordinado. |
| Regresiones al rediseÃ±ar | Media | Medio | Mantener contrato de API; verificar flujos manuales documentados. |
| Sin tiempo para tests | Alta | Medio | Empezar por auth y permisos (mayor riesgo). |
| LÃ­mites gratuitos de Atlas/Vercel | Baja | Medio | Documentar cuotas y plan de salida (Docker + VPS). |

## 6. Definition of Done (por tarea)

1. CÃ³digo implementado y revisado.
2. Sin secretos ni `console.log` de datos sensibles.
3. DocumentaciÃ³n actualizada (`README`, `docs/`, `CHANGELOG`).
4. Build/instalaciÃ³n reproducible.
5. Flujo probado manualmente o con test automatizado.
6. Sin nuevas vulnerabilidades altas (`npm audit`).

