# Despliegue y operación

## 1. Requisitos

- Node.js ≥ 22.12 (CI usa Node 24) y npm.
- Cuenta de MongoDB Atlas (o instancia local) para producción.
- Cuenta gratuita de Cloudinary (opcional, para subida directa de imágenes).
- Cuenta de Vercel (opcional para producción) y Git.

## 2. Desarrollo local

### Sin configurar nada (demo)

```bash
npm run install:all

# Terminal 1: API + MongoDB en memoria + seed (puerto 3000)
npm run dev:backend

# Terminal 2: Vite (puerto 5173, proxy /api → localhost:3000)
npm run dev:frontend
```

### Con MongoDB propia

```bash
cp backend/.env.example backend/.env     # Windows: copy backend\.env.example backend\.env
# completar MONGO_URI y JWT_SECRET (≥32 chars)
npm run seed                              # datos demo idempotentes
npm --prefix backend start                # http://localhost:3000
npm --prefix frontend run dev             # http://localhost:5173
```

`frontend/.env` (copiar de `.env.example`) solo necesita variables `VITE_*`: por defecto `VITE_API_URL=/api` usa el proxy de Vite en desarrollo. Para demo local se puede poner `VITE_DEMO_CREDENTIALS=true` y mostrar accesos rápidos a las cuentas demo en `/login`.

### Credenciales demo (seeder)

| Rol | Email | Password |
|-----|-------|----------|
| admin | `admin@atelier.test` | `Admin1234!` |
| inmobiliario | `sofia@atelier.test` | `Agente1234!` |
| inmobiliario | `martin@atelier.test` | `Agente1234!` |
| invitado | `visitante@atelier.test` | `Visita1234!` |

> Cambiar o eliminar estas cuentas antes de un entorno real con datos sensibles. El registro público crea siempre `invitado`; para publicar hay que habilitar el rol `inmobiliario` (por ejemplo desde MongoDB o el seeder).

## 3. MongoDB Atlas

1. Crear cluster gratuito (M0).
2. Database Access → usuario dedicado con `readWrite` solo sobre la base del proyecto (no admin de Atlas).
3. Network Access → IP de desarrollo; para Vercel, `0.0.0.0/0` (documentar el riesgo) o Private Endpoint en planes pagos.
4. Copiar el connection string a `MONGO_URI` (local y Vercel).
5. Los índices se crean solos desde Mongoose (`createdAt`, `price`, `location`, `operation+propertyType`, `featured+createdAt`, `user`).

## 4. Backend en Vercel

1. Importar el repositorio con **Root Directory = `backend`**.
2. Framework preset: *Other*. Build command vacío (o `npm run vercel-build`).
3. Variables de entorno (Production y Preview):

   | Variable | Valor |
   |----------|-------|
   | `MONGO_URI` | connection string con la contraseña **rotada** |
   | `JWT_SECRET` | secreto nuevo ≥ 32 chars (distinto al local si se desea; el nuevo local está en `backend/.env`) |
   | `NODE_ENV` | `production` |
   | `CORS_ORIGINS` | `https://<frontend>.vercel.app,https://<dominio-propio>` (sin barra final) |
   | `CLOUDINARY_CLOUD_NAME` | opcional (habilita uploads) |
   | `CLOUDINARY_API_KEY` | opcional |
   | `CLOUDINARY_API_SECRET` | opcional |
   | `CLOUDINARY_FOLDER` | opcional (`atelier-inmobiliario/propiedades`) |

4. `backend/vercel.json` enruta `/api/(.*)` a `api/[...path].js`, que importa `serverless.js` → inicializa entorno/conexión una vez y delega en `app.js`.
5. Verificar `GET https://<backend>.vercel.app/api/health` → `{ "status": "ok", "db": "connected" }`.
6. Probar `GET https://<backend>.vercel.app/api/uploads/status` para confirmar si Cloudinary quedó configurado.

> **Cold start / conexión:** `serverless.js` reutiliza la conexión Mongoose cacheada. No ejecutar `app.listen()` en la función.

## 5. Frontend en Vercel

1. Importar el repo con **Root Directory = `frontend`**.
2. Framework preset: *Vite*. Build: `npm run build`, output: `dist`.
3. Variables: `VITE_API_URL=https://<backend>.vercel.app/api` y `VITE_DEMO_CREDENTIALS=false`.
4. `frontend/vercel.json` reescribe todas las rutas a `/index.html` (SPA).
5. Tras desplegar, agregar el dominio resultante a `CORS_ORIGINS` del backend y redeployar el backend.

### Alternativa Nginx + PM2 (AWS EC2)

```nginx
server {
  listen 443 ssl;
  server_name inmob.example.com;

  root /var/www/inmob/frontend/dist;
  index index.html;

  location /api/ {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
  }

  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

- Backend con `pm2 start server.js --name atelier-api` y `pm2 save`.
- HTTPS con Certbot (`certbot --nginx`).
- Definir `CORS_ORIGINS=https://inmob.example.com` y `NODE_ENV=production`.
- Abrir solo 80/443 en el security group; el 3000 queda interno.
- Para uploads, cargar también las variables `CLOUDINARY_*` en el `.env` del servidor.

## 6. Cloudinary (plan gratuito)

1. Crear cuenta en <https://cloudinary.com> (plan Free).
2. Dashboard → copiar Cloud Name, API Key y API Secret.
3. Cargar las tres variables en backend local y en Vercel (Production/Preview).
4. Redeployar backend. El wizard de propiedad detecta `configured: true` y habilita arrastrar/soltar + selección de archivos (JPG/PNG/WebP ≤ 8 MB, hasta 10 imágenes). Si no está configurado, permite imágenes por URL.

## 7. Smoke tests post-deploy

```bash
curl https://<backend>/api/health
curl "https://<backend>/api/properties?limit=2&operation=venta&sort=price"
curl -X POST https://<backend>/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sofia@atelier.test","password":"Agente1234!"}'
```

En la UI verificar: home + catálogo sin sesión, búsqueda/filtros, detalle con WhatsApp, favoritos, login (sesión persiste al recargar), registro como invitado, publicación con wizard (si Cloudinary está configurado, subir una imagen real), edición, borrado, logout y 404.

## 8. Rollback

- **Vercel**: Deployments → Promote a un deployment anterior. Las variables de entorno se versionan aparte.
- **Atlas**: restaurar snapshot (si está habilitado) o `mongorestore` desde backup.
- **Nginx/EC2**: mantener el release anterior en `releases/` y cambiar el symlink; `pm2 restart`.

## 9. Costos y límites (referencia)

| Servicio | Plan | Límite relevante |
|----------|------|------------------|
| Vercel Hobby | Gratis | 100 GB-h funciones/mes, uso no comercial |
| Atlas M0 | Gratis | 512 MB, conexiones limitadas |
| Cloudinary Free | Gratis | Créditos mensuales limitados (suficiente para demo/portafolio) |
| Dominio | ~USD 10/año | Opcional |

> Para un portfolio, los planes gratuitos alcanzan. Para uso comercial, revisar términos de Vercel Hobby y migrar a Pro o a un VPS.

## 10. Checklist de release

- [ ] Secretos rotados y solo en el panel del proveedor (Atlas, Vercel, JWT).
- [ ] `npm ci` + `npm run build` en frontend y backend.
- [ ] `npm run lint && npm test && npm run test:e2e && npm run audit` verdes (también en GitHub Actions).
- [ ] `CORS_ORIGINS` incluye el dominio exacto (sin barra final).
- [ ] Health check OK y `/api/uploads/status` según corresponda.
- [ ] Flujo completo probado en producción.
- [ ] Backups y alertas configurados en Atlas/Vercel.
