# Auditoría técnica — Proyecto Inmobiliario

> Fecha: 2026-11-16
> Alcance: repositorio completo (`backend/`, `frontend/`, configuración, documentación y despliegue).
> Estado del proyecto: pausado hace varios meses, con despliegues parciales en Vercel y AWS EC2.

## 1. Metodología

1. Lectura completa del árbol de archivos versionado y del código fuente.
2. Revisión de configuración de build, dependencias, variables de entorno y despliegue.
3. Reproducción de la instalación y del build:
   - `backend`: `npm install` correcto.
   - `frontend`: `npm install` **falla** por conflicto de peer dependencies (`vite@8` vs `@vitejs/plugin-react-swc`).
4. Revisión de seguridad (secretos, autenticación, autorización, CORS, validación).
5. Revisión de calidad (código muerto, duplicación, errores, accesibilidad, UX).
6. Contraste con los objetivos declarados en el README original.

No se ejecutaron pruebas contra la base de datos real ni contra los despliegues productivos para no exponer credenciales ni datos.

---

## 2. Resumen ejecutivo

El proyecto demuestra un dominio correcto del stack MERN y tiene una UI funcional, pero **no es desplegable ni mantenible en su estado actual**. Los problemas más graves son:

- **Credenciales reales expuestas** en el repositorio y en su historial (MongoDB Atlas, `JWT_SECRET`, token OIDC de Vercel).
- **Escalada de privilegios trivial**: cualquier visitante puede registrarse como `admin`.
- **Login roto en producción** por rutas mal formadas en el frontend (`api/auth/...` sin `/` inicial).
- **Build del frontend roto** por dependencias incompatibles y una configuración de Vite no estándar.
- **Dos backends distintos** (`server.js` y `api/index.js`) con comportamiento divergente; la API desplegada no soporta `PUT`, que el frontend usa.
- **Respuesta de login filtra el hash de la contraseña**.

La buena noticia: la mayor parte se corrige sin reescribir el producto. El plan propuesto conserva el stack, ordena la arquitectura y deja una base sólida para portafolio y uso real.

---

## 3. Hallazgos por severidad

### 3.1 Críticos (bloquean uso o exponen el sistema)

| # | Hallazgo | Evidencia | Impacto |
|---|----------|-----------|---------|
| C1 | Secretos reales versionados | `backend/.env.vercel.local` (tracked) contiene `MONGO_URI`, `JWT_SECRET` y `VERCEL_OIDC_TOKEN`. `backend/.env` y `frontend/.env` existen en el working tree y estuvieron en commits históricos. | Cualquiera con acceso al repo puede leer/escribir la base, firmar JWT válidos y suplantar usuarios. |
| C2 | Escalada de privilegios en el registro | `backend/controllers/userController.js:5-14` acepta `role` del body sin restricción. El formulario de registro permite elegir "Admin". | Un visitante puede crear una cuenta `admin` y administrar todo el sistema. |
| C3 | El login devuelve el hash de la contraseña | `userController.js:31-32`: `res.json({ user, token })` con el documento completo. | Fuga de hashes; facilita ataques offline. |
| C4 | Dependencias del frontend irresolubles | `frontend/package.json`: `vite@^8.0.2` junto a `@vitejs/plugin-react-swc@^3.7.1` (peer `^4 || ^5 || ^6`). Reproducido: `npm install` falla con `ERESOLVE`. | No se puede instalar, compilar ni desplegar el frontend desde cero. |
| C5 | Rutas de autenticación mal formadas | `AuthContext.jsx:17,34` y `Register.jsx:19` usan `'api/auth/...'`; `axiosConfig.js:4` define `baseURL` sin barra final. | URL resultante inválida (ej. `https://hostapp/api/auth/login`). Login/registro fallan en producción. |
| C6 | Dos backends con comportamiento distinto | `server.js` (modular, sin `PUT` ni `GET /:id`) vs `api/index.js` (monolítico, con `PUT`, roles por defecto distintos: `user` vs `invitado`). `backend/vercel.json` enruta **todo** a `api/index.js`. | El comportamiento cambia entre local y producción; el frontend llama a endpoints que en local devuelven 404. |

### 3.2 Altos

| # | Hallazgo | Evidencia | Impacto |
|---|----------|-----------|---------|
| A1 | CORS fijo a `localhost:5173` | `server.js:19`; en serverless `origin:'*'` con `credentials:true` es inválido. | El frontend desplegado no puede autenticarse contra el backend local/serverless. |
| A2 | Sin validación de entrada | Controladores toman `req.body` directo; Mongoose solo valida `required`. | Datos corruptos, precios negativos, arrays de imágenes ilimitados, errores 500 por tipos inválidos. |
| A3 | Sin rate limiting en auth | `routes/authRoutes.js` | Fuerza bruta de contraseñas y abuso de registro. |
| A4 | Sin manejo global de errores ni 404 | No hay `errorHandler`; se devuelve `err.message` y detalles internos (`api/index.js:86`). | Fugas de información y respuestas inconsistentes. |
| A5 | Token en `localStorage` sin manejo de expiración | `axiosConfig.js`, `AuthContext.jsx` | Robo de token vía XSS; la sesión queda "logueada" con token vencido y falla en silencio. |
| A6 | `seeder.js` no ejecutable | Usa `require` en proyecto ESM y opciones de Mongoose eliminadas (`useNewUrlParser`). | Imposible poblar datos; script roto. |
| A7 | Endpoint `PUT` inexistente en el backend modular | `routes/propertyRoutes.js` solo GET/POST/DELETE; `PropertyCard.jsx:38` hace `PUT`. | Edición de propiedades rota en local (404). |
| A8 | `GET /api/properties/:id` inexistente en el backend modular | Solo en `api/index.js`. | No se puede implementar detalle de propiedad. |

### 3.3 Medios

| # | Hallazgo | Evidencia |
|---|----------|-----------|
| M1 | Dependencias de backend instaladas en el frontend (`express`, `mongoose`, `cors`, `morgan`, `dotenv`) | `frontend/package.json` |
| M2 | Dependencias sin uso / duplicadas (`bcrypt` + `bcryptjs`, `body-parser` + `express.json()`, `react-error-overlay`, `prop-types` en backend, `react-slick`, `slick-carousel`, `styled-components`) | Ambos `package.json` |
| M3 | Código muerto: `PropertyForm.jsx`, `src/api/propertyApi.js`, `_index.ts.bak`, `bun.lockb`, `.vercel/` versionado | Árbol de archivos |
| M4 | Configuración de Vite no estándar | `public/index.html` como entrada, `<link>` a `../src/index.css`, `vite-plugin-html`, `publicDir` con `index.html` (conflicto de assets). |
| M5 | Tailwind con claves v2 (`purge`, `variants`) y `darkMode:false` | `tailwind.config.js` |
| M6 | `App.css` duplica estilos y se importa junto a `index.css`; tipografía genérica del sistema | `App.jsx:11`, `App.css` |
| M7 | Sin paginación ni búsqueda del lado servidor | `getProperties` trae todo |
| M8 | Sin tests, CI, lint de backend ni formato | Repositorio |
| M9 | Accesibilidad: inputs sin `id`/`htmlFor`, carrusel sin controles accesibles, `alert()`/`confirm()` nativos, foco no gestionado | Login, Register, PropertyCard, PropertyList |
| M10 | Estados de UI incompletos: sin error visible al listar, sin reintento, sin toasts, `PropertyList` exige login para ver propiedades (público objetivo del producto) | `App.jsx` protege `/properties` |
| M11 | Imágenes sin `loading="lazy"`, sin manejo de error de carga | `PropertyCard.jsx` |
| M12 | README con errores de instalación (backend: `cd frontend`), puerto incorrecto (3000 vs 5173) y sin documentación de API/entorno | `readme.md` |
| M13 | Variables `VITE_*` usadas para secretos (se exponen en el bundle) | `frontend/.env` |
| M14 | `.gitignore` insuficiente (solo `SKILLS.md`) | `.gitignore` |
| M15 | Roles inconsistentes entre modelo, backend y textos de UI | `User.js` (`invitado`) vs `api/index.js` (`user`) |

### 3.4 Bajos

- Nombre de archivo `readme.md` en minúsculas; READMEs de plantilla sin personalizar.
- Mensajes de commit poco descriptivos; rama `dependabot/...` remota obsoleta.
- `console.log('Received login request', req.body)` imprime credenciales en logs (`authRoutes.js:9`).
- `App` no tiene página 404.
- Iconografía SVG inline repetida (deuda de componentes).
- Sin `LICENSE`, `CHANGELOG`, `CONTRIBUTING`.

---

## 4. Verificación de arranque

| Comando | Resultado |
|---------|-----------|
| `backend: npm install` | OK (157 paquetes). Advertencia: script nativo de `bcrypt` bloqueado. |
| `backend: npm start` | No verificado contra Atlas (requiere credenciales válidas). El arranque hace `process.exit(1)` si falla la conexión. |
| `frontend: npm install` | **Falla** por `ERESOLVE` (`vite@8` vs plugin SWC). |
| `frontend: npm run build` | No ejecutable sin dependencias. |

---

## 5. Riesgos si se deja como está

1. **Seguridad**: la base puede ser borrada o manipulada por terceros; cuentas admin falsas; contraseñas crackeables.
2. **Operación**: un clon nuevo no compila; el deploy de Vercel usa una implementación distinta a la local.
3. **Portafolio**: los errores de instalación y los secretos expuestos son una señal negativa frente a reclutadores.
4. **Mantenimiento**: la duplicación de backends garantiza que cualquier cambio se implemente dos veces (o se olvide una).

---

## 6. Acciones inmediatas recomendadas (antes de tocar código)

1. **Rotar** la contraseña del usuario de MongoDB Atlas y el `JWT_SECRET`.
2. **Revocar** el token OIDC de Vercel y regenerarlo.
3. Sacar del repositorio `.env`, `.env.vercel.local`, `.vercel/` y cualquier artefacto con secretos.
4. Purgar el historial con `git filter-repo` o BFG (ver `docs/04-seguridad.md`).
5. Revisar accesos de Atlas (IP allowlist, usuario dedicado, permisos mínimos).

> El resto del plan asume que estos pasos se ejecutan en paralelo a la refactorización.

---

## 7. Conclusión

La base funcional es rescatable: modelo de datos simple, UI ya maquetada y despliegue probado. El problema no es el stack sino la **falta de una única fuente de verdad** (dos backends, dos configuraciones, secretos duplicados) y la **ausencia de controles de seguridad**. El plan de `docs/01-plan.md` prioriza exactamente eso antes de agregar funcionalidad.
