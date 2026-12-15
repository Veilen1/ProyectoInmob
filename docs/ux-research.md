# Investigación UX/UI — Atelier Inmobiliario

> Patrones 2025–2026 de portales inmobiliarios + biblioteca local Feima Design, aplicados a la dirección «Híbrido editorial + portal» (`docs/06-ui-design.md`).
> Regla de oro: **la estructura y los flujos los aporta el portal; la piel y el tono los aporta el atelier.** Lo editorial no puede costar claridad, velocidad ni accesibilidad.

## 0. TL;DR — decisiones que ya podemos tomar

- Home con buscador protagonista (operación + ubicación + tipo + precio) y, debajo, una selección editorial curada; no un catálogo infinito.
- Catálogo: filtros en sidebar sticky en desktop; en mobile, bottom sheet con CTA sticky «Ver N propiedades» + chips removibles; estado en la URL.
- Card: foto 4:3 sin texto encima ni carrusel, precio grande en Fraunces, ubicación, dorm./baños/m², corazón siempre visible y un solo badge.
- Detalle: galería manual (sin autoplay) → ficha → descripción → amenities → ubicación textual con link a Google Maps → anunciante → similares; CTA de WhatsApp sticky (columna derecha en desktop, barra inferior en mobile).
- Confianza explícita: quién publica, cuándo, qué es «Destacado» y qué datos son responsabilidad del anunciante. Sin métricas ni sellos inventados.
- Publicar = wizard de 3 pasos con borrador local y fotos primero; nada de un formulario de 20 campos en una página.

## 1. Hallazgos de competidores (2025–2026)

| Tema | Qué hacen los referentes | Fuentes |
|---|---|---|
| Home y buscador | Zonaprop: hero «Encontrá tu hogar» con pestañas Alquilar / Comprar / Emprendimientos y selector de tipo. Airbnb: vuelve al buscador clásico (dónde / cuándo / quiénes) y en 2025 retiró sus «Categories» aspiracionales. yaencontre: la home ganó peso como entrada con descubrimiento curado (10% → 46,6% de primeras visitas, según su caso publicado). | [zonaprop.com.ar](https://www.zonaprop.com.ar/), [Skift 25-09-2025](https://skift.com/2025/09/25/airbnbs-categories-were-meant-to-reinvent-the-search-box-now-theyre-gone/), [Airbnb Winter 2024](https://www.adamshutsa.com/winter-2024), [Hi Experience](https://www.hiexperience.es/casos-de-exito/yaencontre) |
| Filtros | Zonaprop y Argenprop agrupan por operación, tipo, precio/moneda, ambientes, dormitorios, baños, superficie, expensas, características y antigüedad; Argenprop repite «Limpiar / Aplicar» por grupo. Airbnb suma histograma de precio y botón con conteo en vivo («Show 666 homes»). | [zonaprop.com.ar](https://www.zonaprop.com.ar/), [argenprop.com](https://www.argenprop.com/), [TYPENORM 2026](https://typenorm.com/articles/airbnb-ux-teardown) |
| Filtros en mobile | Bottom sheet o pantalla completa; disparador sticky con contador «Filtros (3)»; CTA sticky «Ver X resultados» con conteo en vivo; chips activos removibles (quitar aplica al instante); «Limpiar todo»; estado persistente en URL. | [Baymard](https://baymard.com/blog/ecommerce-filter-ui), [Shopify](https://shopify.dev/docs/storefronts/themes/navigation-search/filtering/storefront-filtering/storefront-filtering-ux), [BTNG 2025](https://www.btng.studio/articles/top-ecommerce-ux-filter-design-patterns-practical-tips-for-2025) |
| Cards | Zillow: precio, camas, baños, m², dirección, guardar, 3 fotos y una línea de estado («Price cut», «Open house»). Redfin: badge («NEW 12 HRS AGO») + 3 frases cortas. Argenprop: «USD 309.000 + $379.000 expensas», 106 m², 3 dorm., 3 baños, «1/44» fotos. Zonaprop: expensas en cada card, «Bajó de precio», «Permite mascotas». Properati: «Publicado hace 3 días». Airbnb: foto 4:3 sin texto encima, metadatos en 3 líneas y precio al final. | [UX Planet 12-2026](https://agency.uxplanet.org/blog/real-estate-ux/), [argenprop.com](https://www.argenprop.com/), [Roomix CABA 2026](https://roomix.ai/blog/mejores-portales-inmobiliarios-capital-federal), `design-systems\airbnb\DESIGN.md` (ver §6) |
| Detalle | Zillow y Realtor comparten 8 bloques (valor estimado, historial de precio, impuestos, pago mensual, riesgo climático, barrio, escuelas, similares) + tour/contacto siempre a mano. Airbnb: mosaico de 5 fotos → carrusel swipe en mobile; panel de reserva sticky → barra inferior fija en mobile. StreetEasy: contador «1 of 11», botones grandes para consultar, agendar y guardar. | [UX Planet 12-2026](https://agency.uxplanet.org/blog/real-estate-ux/), `design-systems\airbnb\DESIGN.md` (ver §6), [Pratt IXD](https://ixd.prattsi.org/2023/02/design-critique-streeteasy-app/) |
| Galería y fotos | Miniaturas + zoom + teclado en desktop; swipe con contador visible en mobile; orden lógico (fachada/living → cocina → dormitorios → baños → exterior) y caption por ambiente. Zoopla: avisos de venta con 15+ fotos tuvieron 38% más clics en búsqueda que los de 5 fotos; StreetEasy: los contactos suben a partir de 6–7 fotos. | [DiverseKit 2026](https://diversekit.com/blog/property-listing-page-design), [Zoopla](https://support.zoopla.co.uk/hc/en-gb/articles/4405589147281-Best-Practice-for-listings), [StreetEasy](https://streeteasy.com/blog/tips-to-make-your-listing-more-successful) |
| Confianza y transparencia | Zonaprop admite avisos Súper Destacado / Destacado / Simple según pago; Realtor muestra «Brokered by» y aclara qué datos vienen de registros públicos; Zillow aclara que sus cálculos son estimaciones. Idealista: guardar búsqueda + alertas de nuevos y bajas de precio; listas de favoritos compartibles. | [Zonaprop ayuda](https://help.zonaprop.com.ar/s/article/Qu%C3%A9-planes-hay-en-Zonaprop), [UX Planet 12-2026](https://agency.uxplanet.org/blog/real-estate-ux/), [Idealista](https://www.idealista.com/aplicaciones) |
| Estados vacíos / error / carga | Según Baymard, ~50% de los sitios falla en «sin resultados» y 68% son callejones sin salida (solo «revisá la ortografía»). Distinguir primer uso / sin resultados / error; el vacío reemplaza al contenido; skeleton con la forma real; error con causa, recuperación e input preservado. | [Baymard 2025](https://baymard.com/blog/no-results-page), [LogRocket 2025](https://blog.logrocket.com/ux-design/no-results-found-page-ux), [Carbon](https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states), [accessibility.build](https://accessibility.build/blog/accessible-loading-empty-error-states) |
| Publicación | Zonaprop publica con wizard: operación/tipo → ubicación → fotos/videos/planos → características → título/descripción → precio → plan. Aviv Group puso fotos/documentos primero + autosave por paso y bajó el tiempo de 45 a <30 min (−30%). CFPB y FormCreatorAI: >10 campos o uploads → multi-paso de 3–6 pasos. | [Zonaprop ayuda](https://help.zonaprop.com.ar/s/article/C%C3%B3mo-publico-un-aviso-clasificado-ZP), [Aviv Group](https://jbschneider.design/case-study-aviv-listing-funnel.html), [CFPB](https://cfpb.github.io/design-system/guidelines/designing-forms), [FormCreatorAI 2025](https://www.formcreatorai.com/multi-step-vs-single-page-forms) |
| Accesibilidad | Los mapas no necesitan ser accesibles en sí: necesitan una lista equivalente. WCAG 2.2 AA: target mínimo 24×24 (44×44 es craft), foco visible y no tapado por barras sticky (2.4.11), alternativa a arrastrar (2.5.7), alt descriptivo por foto y galerías por teclado. | [Accessibility Scanner 2026](https://www.accessibilityscanner.org/blog/real-estate-website-accessibility), [WCAG.World 2026](https://wcag.world/blog/map-based-real-estate-listings-lock-out-screen-reader-users), [ArdorSEO](https://ardorseo.com/blog/ada-compliance-for-real-estate-websites) |

## 2. Qué adoptamos y qué evitamos

| Adoptamos | Evitamos |
|---|---|
| Home con buscador protagonista + selección editorial de 3 propiedades reales. | Copiar el catálogo entero en la home o inventar propiedades/métricas para llenar bloques. |
| Filtros agrupados y con vocabulario argentino (operación, tipo, moneda, precio, dormitorios, baños, amenities, orden). | Filtros que el backend no puede resolver o que confunden (ej. «acepta mascotas» si no es un dato real). |
| Mobile: bottom sheet con CTA sticky y conteo + chips removibles. | Sidebar comprimido en mobile o filtros que recargan la grilla a cada toque dentro del drawer. |
| Card escaneable: foto → ubicación → título → specs → precio → frescura. | Carrusel con autoplay en cada card, texto sobre la foto, sombras fuertes, iconos sin texto. |
| Detalle con galería manual, ficha técnica, anunciante visible y CTA WhatsApp sticky. | Mapa embebido en el MVP (peso, accesibilidad, costo): se reemplaza por ubicación textual + link a Google Maps. |
| Registro contextual: explorar, ver detalle y guardar favoritos sin cuenta. | Pedir login para ver una propiedad o para guardar un favorito. |
| «Destacado» rotulado en palabras si existe; autoría y fecha de publicación visibles. | Avisos pagos mezclados sin etiqueta, contadores de visitas inflados, «consultar precio». |
| Wizard de 3 pasos con fotos primero, borrador local y vista previa. | Formulario único de 20 campos, `alert()`/`confirm()` nativos, guardar sin feedback. |
| Voseo cálido y editorial en Home/404; literal y directo en tareas. | Emojis en la UI, signos de admiración repetidos, «¡Listo!», «Algo salió mal». |

## 3. Recomendaciones por página / componente

### Home (`/`)
- H1 en Fraunces con tono atelier (ej. «Tu próxima dirección empieza acá.») + bajada de una línea. Buscador en tarjeta papel elevada: toggle Comprar/Alquilar, ubicación, tipo, precio máximo y botón «Buscar propiedades»; en mobile se apila y el botón va full-width.
- Debajo: «Selección de la semana» (3 propiedades reales, con ficha destacada asimétrica) y «Barrios para explorar» (links al catálogo con filtro aplicado). Si no hay propiedades, estado vacío con CTA «Publicá la primera propiedad» (si el rol lo permite).
- Bloque «¿Sos inmobiliaria?» con CTA a registro/login. Sin testimonios, cifras ni sellos de confianza inventados.

### Catálogo (`/propiedades`)
- Encabezado: H1 dinámico según filtros («Departamentos en venta en Palermo»), conteo («18 propiedades») y select de orden («Más recientes», «Menor precio», «Mayor precio»), con labels explícitos.
- Desktop ≥1024: sidebar sticky de 260–280 px con grupos (Operación, Tipo, Moneda, Precio mín./máx., Dormitorios, Baños, Amenities) y «Limpiar filtros» visible solo si hay filtros activos. Los cambios aplican sin recargar; quitar un chip aplica al instante.
- Mobile: barra sticky bajo el navbar con «Filtros (n)» + «Ordenar»; bottom sheet de hasta 90dvh con secciones, footer sticky «Ver N propiedades» (conteo en vivo si el backend lo permite; si no, «Ver propiedades») y «Limpiar». Al aplicar: se cierra el sheet y el foco va al título de resultados.
- Chips de filtros activos arriba de la grilla (texto del filtro + ×). Estado 100% en la URL (`searchParams`) para compartir y preservar al volver.
- Grilla 1/2/3 columnas (destacada a 2 columnas solo ≥1024). Paginación «Anterior / Página 2 de 4 / Siguiente» con scroll al inicio de resultados. Estados: skeleton de cards, vacío con filtros nombrados + «Limpiar filtros», error con «Reintentar».

### Card de propiedad
- Jerarquía: imagen 4:3 (`aspect-ratio`, `object-cover`) con corazón 44×44 arriba a la derecha (botón, `aria-pressed`, fuera del link) y a lo sumo un badge («Venta»/«Alquiler» o «Destacado») → folio editorial opcional (01, 02…) + ubicación (eyebrow) → título (Fraunces, máx. 2 líneas) → «3 dorm. · 2 baños · 85 m²» → precio (Fraunces grande, `tnum`, «USD 250.000» + «Expensas $ 120.000» si existe) → «Publicado hace 3 días».
- Un solo enlace principal (título con `::after` que estira el área clickeable); sin carrusel; borde 1px `line`; hover: `scale(1.03)` de la foto (250–300 ms) y título subrayado; `prefers-reduced-motion` lo desactiva.
- Los datos que no estén en el contrato (`03-api.md`: moneda, expensas, m², operación, tipo, amenities) no se muestran hasta que el backend los exponga. En «Mis propiedades» la card cambia a fila de gestión con estado y acciones.

### Detalle (`/propiedades/:id`)
- Breadcrumb + H1 + ubicación. Galería arriba: desktop 1 foto grande + 4 miniaturas (o grilla 2×2); mobile carrusel swipe manual con contador «1/8» y botón «Ver todas» que abre lightbox accesible (dialog, Esc, flechas, foco atrapado y devuelto).
- Columna principal: precio + expensas + badges; ficha técnica en `<dl>` (tipo, operación, dormitorios, baños, m² si existe, amenities); descripción; amenities con íconos SVG; ubicación como texto + «Ver en Google Maps» (nueva pestaña, `rel="noopener"`); bloque del anunciante (iniciales/avatar, nombre, «Inmobiliaria»/«Particular», fecha de publicación); «Propiedades similares» (3 cards, misma operación/tipo/ciudad).
- Columna derecha sticky (≥1024, 320–360 px): precio, CTA primario «Consultar por WhatsApp» (`wa.me` con mensaje prearmado: «Hola, me interesa la propiedad “<título>” que vi en Atelier Inmobiliario: <url>»), «Guardar en favoritos» secundario y nota «Te responde la inmobiliaria que publicó este aviso».
- Mobile <1024: barra inferior fija con precio resumido + «WhatsApp» + corazón; `padding-bottom` en el contenido y `env(safe-area-inset-bottom)` para que nada quede tapado. Si el aviso no tiene teléfono, no mostrar un botón muerto.
- Si el usuario es dueño o admin: acciones «Editar» y «Eliminar» visibles. Estados: skeleton, 404 de propiedad («Esta propiedad ya no está publicada» + «Ver propiedades»), error con «Reintentar».

### Login y registro (`/login`, `/registro`)
- Layout split en desktop (panel editorial con textura papel a la izquierda, formulario en columna única ≤480 px a la derecha); en mobile solo formulario con wordmark arriba.
- Labels arriba, `autocomplete` correcto (`email`, `current-password`, `new-password`), botón mostrar/ocultar contraseña y helper de requisitos antes del error. Validación al salir del campo (`on blur`), error junto al campo con `role="alert"`, foco al primer error.
- Registro: nombre, email, contraseña, términos. Decir con claridad: «Crear cuenta te sirve para guardar favoritos y consultas. Para publicar propiedades necesitás rol de inmobiliaria.» Sin botones de Google/Apple ni «¿Olvidaste tu contraseña?» si no existen.
- Errores: credenciales → «No pudimos iniciar sesión. Revisá tu email y tu contraseña.»; email tomado → «Ese email ya tiene una cuenta. Probá iniciar sesión.»; 429 → «Hiciste demasiados intentos. Esperá unos minutos y probá de nuevo.». Éxito: volver a la ruta de origen (`from`) o al inicio, con toast de bienvenida.

### Panel «Mis propiedades» (`/mis-propiedades`)
- H1 «Mis propiedades», subtítulo con conteo («3 propiedades publicadas»), CTA primaria «Publicar propiedad». Lista en filas/cards horizontales: miniatura, título, ubicación, precio, estado como badge con palabra, fecha; acciones «Editar», «Ver», «Eliminar» (las raras, en menú overflow).
- Vacío de primer uso: «Todavía no publicaste ninguna propiedad. Lo que publiques aparece acá para editarlo o pausarlo.» + «Publicar mi primera propiedad». Invitado que entra por URL: «Tu cuenta todavía no tiene permiso para publicar. Si trabajás en una inmobiliaria, pedile al equipo de Atelier que active tu rol.» + links a Favoritos y Propiedades.
- Eliminar: diálogo `role="alertdialog"` con nombre y consecuencia («¿Eliminar “Depto en Palermo”? Se borra del catálogo y no se puede deshacer.»), foco inicial en «Cancelar», confirmar en danger, toast «Eliminaste “Depto en Palermo”.». Error al cargar/eliminar con reintento y sin perder lo que se estaba haciendo.

### Formulario de propiedad (crear/editar)
- Wizard de 3 pasos con stepper visible («Paso 1 de 3», `aria-current="step"`): **1) Lo básico** (operación, tipo, título, ubicación, precio, moneda, expensas si existe, dormitorios, baños, m² si existe, amenities); **2) Fotos** (drag & drop + botón, hasta 10, JPG/PNG/WebP ≤5 MB, previews, reordenar con botones accesibles, marcar portada, progreso por archivo, error por archivo con «Reintentar», ayuda: «La primera foto es la portada. Fotos horizontales, luminosas y sin texto.»); **3) Descripción y vista previa** (contador 20–2000, preview de card y detalle, resumen de errores con links a cada campo, «Publicar propiedad» / «Guardar cambios»).
- Borrador automático en localStorage (debounced) con indicador «Guardado hace un momento»; al volver, restaurar y avisar; confirmar antes de salir con cambios sin guardar.
- Al enviar: botón `aria-disabled="true"` + «Publicando…» (mismo ancho) + `role="status"` + campos `readOnly`; nunca limpiar lo escrito. Error del servidor: mensaje con causa y reintento. Éxito: toast «Publicaste “<título>”.» y redirección a Mis propiedades (o al detalle).
- Mobile: una columna, inputs de 16 px (evita zoom en iOS), `inputMode` numérico en precio/dormitorios/baños, targets 44 px, cámara disponible en el uploader.

### Favoritos (`/favoritos`)
- H1 «Tus favoritos» con conteo y grilla de cards. Copia honesta según implementación: «Se guardan en este navegador. Creá una cuenta para conservarlos si cambiás de dispositivo.» (no prometer sincronización si sigue siendo localStorage).
- Quitar con el corazón o con «Quitar de favoritos»; toast «Quitamos “<título>” de tus favoritos.» con «Deshacer» si es barato de implementar. Vacío: «Todavía no guardaste propiedades. Tocá el corazón en cualquier aviso para armar tu lista.» + «Explorar propiedades».

### Perfil (`/perfil`)
- Cabecera con avatar de iniciales, nombre, email y badge de rol legible («Invitada/o», «Inmobiliaria», «Administración»). Secciones: «Tus datos» (solo lectura si no hay endpoint de edición; editable si existe), «Tus favoritos» (link + conteo), «Mis propiedades» (solo roles habilitados), «Cerrar sesión» (secundario, confirmación simple). Feedback con toast «Guardamos tus cambios.» y errores inline.

### 404 (`*`)
- Ilustración geométrica CSS en paleta papel/terracota + H1 «Esta página se mudó.» + texto «Revisá la dirección o volvé al catálogo para seguir buscando.» + «Ir al inicio» (primario) y «Ver propiedades» (secundario). Mantener navbar y footer; `document.title` «Página no encontrada · Atelier Inmobiliario». Para propiedad inexistente, reutilizar el patrón con copy específico.

### Navbar y footer
- Navbar sticky de 64–72 px, papel translúcido con blur suave y hairline inferior; wordmark Fraunces «ATELIER / INMOB». Links con `aria-current="page"`: Propiedades, Favoritos (contador si >0), Publicar (o «Mis propiedades» según rol). Derecha: «Ingresar» (ghost) + «Publicar propiedad» (primario) para invitados; menú de avatar (Perfil, Mis propiedades, Cerrar sesión) para sesión iniciada.
- Mobile: botón hamburguesa 44×44 con `aria-expanded`, drawer con foco atrapado, Escape y cierre al navegar; «Publicar» no se esconde si el rol lo permite.
- Footer: 3 columnas (Explorar / Cuenta / Institucional) + hairline, wordmark y «Atelier Inmobiliario · Hecho en Argentina». No incluir links a páginas que no existen (nada de `href="#"`).

## 4. Checklist de accesibilidad, rendimiento y mobile

### Accesibilidad (WCAG 2.2 AA)
- [ ] Contraste verificado con los tokens reales: `#1C1917` sobre papel 15,7:1; `#5A534B` sobre papel 6,8:1 y sobre `paper-2` 6,2:1; blanco sobre terracota 5,4:1; **terracota `#B4472A` sobre `paper-2` da 4,41:1 → no usarlo para texto chico**; `gold #A8813F` sobre papel da 3,2:1 → solo decorativo/líneas.
- [ ] Foco visible en todo control (`:focus-visible`, 2px terracota + offset; doble anillo papel + terracota sobre fotos); nunca `outline: none` sin reemplazo; `scroll-margin` para que navbar y barra sticky no tapen el foco.
- [ ] Todo operable por teclado con controles nativos (`button`, `a href`, `input`, `select`, `fieldset/legend`); drawer, lightbox y diálogo con focus trap, Esc y devolución de foco; skip link «Saltar al contenido».
- [ ] Un H1 por página, landmarks (`header/nav/main/footer`), jerarquía de headings sin saltos, `<html lang="es-AR">`.
- [ ] Formularios: `label` visible + `htmlFor`, `autocomplete`, `aria-describedby` (ayuda + error), `aria-invalid`; errores con `role="alert"`; botón ocupado con `aria-disabled` y `role="status"`; los inputs nunca se limpian al fallar.
- [ ] Imágenes: `alt` descriptivo por foto («Living con ventanal al balcón»), nunca «Imagen 1»; miniaturas decorativas `alt=""`; íconos decorativos `aria-hidden`.
- [ ] Resultados y filtros anunciados (`role="status"`: «Se encontraron 18 propiedades»); toasts `role="status"` sin mover foco; `aria-pressed` en favoritos y chips.
- [ ] Targets ≥24×24 (AA) y ≥44×44 en mobile; separación entre controles; zoom 200% y reflow a 320 px sin scroll horizontal; no bloquear pinch zoom.
- [ ] `prefers-reduced-motion: reduce` desactiva translate/scale/rotate (sello, fade-up, hover zoom); sin autoplay ni parpadeos.
- [ ] Prueba manual: recorrido completo con Tab, axe/Lighthouse ≥95 y lector de pantalla en catálogo, detalle y publicación.

### Rendimiento
- [ ] Imágenes: `loading="lazy"` + `decoding="async"` salvo la primera del detalle (`fetchPriority="high"`), `width/height` o `aspect-ratio` para CLS 0; transformaciones Cloudinary (`f_auto,q_auto`, anchos 400/800/1200, `c_fill,ar_4:3` en cards).
- [ ] Fuentes: `display=swap`, subset latin, precargar 2–3 variantes; fallback Georgia/`ui-sans-serif` con métricas ajustadas.
- [ ] JS liviano: quitar `react-responsive-carousel`; SVG inline; `React.lazy` por ruta para panel y formulario; debounce 300 ms en búsqueda y cancelar requests previos (`AbortController`).
- [ ] Skeletons en catálogo, detalle y panel (forma real del contenido), nunca spinner de página completa; error con reintento; aviso a los 15 s («Esto está tardando más de lo esperado»).
- [ ] Metas: LCP <2,5 s en mobile, CLS <0,1, INP <200 ms, Lighthouse mobile Performance ≥90 y A11y/SEO/BP ≥95; animar solo `transform` y `opacity` (150–300 ms).

### Mobile
- [ ] Mobile-first desde 360–390 px; breakpoints 640/1024/1280; grilla 1→2→3 columnas.
- [ ] Bottom sheet de filtros: máx. 90dvh, scroll interno, footer sticky, cierre por backdrop/Esc, foco atrapado y devuelto al botón «Filtros».
- [ ] Detalle: barra inferior sticky (precio + WhatsApp + favorito) con `env(safe-area-inset-bottom)`; el contenido reserva espacio para que nada quede tapado.
- [ ] Inputs a 16 px; el teclado virtual no tapa el campo enfocado ni el CTA del paso; targets 44×44; chips con scroll horizontal.
- [ ] Probar en 360×640, 390×844, 768×1024 y 1280×800, en portrait y landscape, con red lenta simulada.

## 5. Principios de microcopy (español rioplatense)

- **Voseo natural, sin rigidez:** «Encontrá», «Publicá», «Revisá», «Tocá el corazón», «¿Querés eliminar…?». Nada de «Ingrese / Regístrese».
- **Un término por concepto:** «propiedad» (no alternar con inmueble/aviso), «publicación», «favoritos», «inmobiliaria», «anunciante». «Comprar/Alquilar» en filtros; «Venta/Alquiler» en badges y fichas.
- **Botones = verbo + objeto:** «Buscar propiedades», «Publicar propiedad», «Guardar cambios», «Crear cuenta», «Iniciar sesión». Nunca «Enviar», «OK», «Aceptar» o «Ir» solos.
- **Errores en tres partes (qué pasó, por qué si se sabe, qué hacer), sin culpar:** «No pudimos publicar tu propiedad. Revisá los campos marcados y probá de nuevo.»; «Ese email ya tiene una cuenta. Probá iniciar sesión.»; «Hiciste demasiados intentos. Esperá unos minutos.»
- **Vacíos con salida:** «No encontramos propiedades con esos filtros. Probá ampliar el precio o quitar alguna comodidad.» + «Limpiar filtros». Primer uso: «Todavía no guardaste propiedades. Tocá el corazón en cualquier aviso para armar tu lista.»
- **Éxito en pasado y con objeto:** «Publicaste “Casa en Villa Urquiza”.», «Guardamos los cambios.»; nada de «¡Listo!» ni «¡Éxito!».
- **Números a la argentina:** «USD 250.000», «$ 850.000», «Expensas $ 120.000», «3 dormitorios», «85 m²», «Publicado hace 3 días» (con fecha exacta en `title`).
- **Tono:** cálido y editorial en Home, 404 y vacíos; literal y directo en panel, formulario y errores. Sin emojis en la UI (íconos SVG), sin signos de admiración repetidos, sin humor sobre plata o seguridad.

## 6. Referencia Feima Design aplicada al híbrido editorial + portal

**Archivos leídos** (base `C:\Users\Veile\.vscode\extensions\feima.open-design-agent-kit-0.6.0\`):
- `readme.md` · `instructions\open-design.instructions.md` · `assets\open-design\voice.md` (guía de tono del asistente; no es microcopy del producto)
- `assets\open-design\design-systems\airbnb\{DESIGN.md,tokens.css}` · `warm-editorial\{DESIGN.md,tokens.css}` · `terracotta\{DESIGN.md,tokens.css}` · `editorial\{DESIGN.md,tokens.css}` · `atelier-zero\DESIGN.md` · `paper\tokens.css`
- `assets\open-design\craft\{product-ui,state-coverage,action-states,ux-writing,anti-ai-slop,accessibility-baseline,animation-discipline,typography-hierarchy-editorial}.md`
- `assets\open-design\skills\{app-search,app-form,app-detail,flow-sign-in}\SKILL.md` · `assets\open-design\design-templates\web-prototype-taste-editorial\SKILL.md`

| Referencia | Qué tomar para Atelier |
|---|---|
| **warm-editorial** (`assets\open-design\design-systems\warm-editorial\`) | Papel cálido + serif display + sans; **un solo acento por pantalla**; inputs con línea inferior; radios 10/16/24; elevación solo en hover/overlays; `--motion-fast 150ms`, `--motion-base 240ms`, `--ease-standard cubic-bezier(.2,0,0,1)`; foco con halo cálido `0 0 0 4px rgba(155,91,50,.24)`; ritmo de secciones 112/80/56 px. |
| **terracotta** (`assets\open-design\design-systems\terracotta\`) | Dos niveles papel/arcilla (`#F7EEE0` / `#EFE3D0`), tinta `#241C15`, terracota `#BD5B34`, borde `#DCCDB4`; radios 8/16/20; regla de craft: **serif solo en titulares, cuerpo en sans**. Refuerza usar Fraunces en H1/precio e Instrument Sans en todo lo demás. |
| **editorial** (`assets\open-design\design-systems\editorial\`) | Superficie elevada `#FFFDF8`, acento `#9A5A2F`, radios chicos 4/8/12 para inputs y campos; easing `cubic-bezier(.22,1,.36,1)`; foco `0 0 0 4px rgba(154,90,47,.24)`. Útil para formularios y tablas del panel. |
| **airbnb** (`assets\open-design\design-systems\airbnb\`) | Patrones de portal: card con foto 4:3 y radio 14 px, sin sombra, metadata con gaps de 4–8 px y 24 px entre cards; búsqueda segmentada tipo pill; panel sticky con sombra en 3 capas → barra inferior en mobile; hero de 5 fotos → carrusel swipe; targets ≥44 px. **No copiar** el coral `#FF385C` ni su tipografía propietaria. |
| **Skills y craft** (`assets\open-design\skills\`, `assets\open-design\craft\`) | `app-search`: filtros con conteo y estados empty/loading. `app-form`: una columna, labels arriba, >8–10 campos → pasos, resumen de errores. `app-detail`: breadcrumb + acción primaria + panel lateral 280–320 px que baja debajo en mobile. `flow-sign-in`: error de email existente con link a iniciar sesión. `state-coverage` + `action-states`: 5 estados, botón ocupado con `aria-disabled` y `role="status"`. `animation-discipline`: 150 ms por defecto, ≤500 ms en UI, solo transform/opacity. `anti-ai-slop`: nada de índigo, gradientes, emojis-icono ni métricas inventadas; ~80% patrones probados + ~20% gesto propio. `typography-hierarchy-editorial`: saltos de escala grandes (display 56–96 vs. body 16–18), tracking negativo, jerarquía por espacio. |

**Tokens propuestos (compatibles con `docs/06-ui-design.md`):**

| Rol | Valor | Nota |
|---|---|---|
| Fondo / superficie | `#F7F2E8` / `#FFFDF8` (alterna `#EFE7D7`) | Papel y tarjeta; borde `#D8CDB8` de 1 px en vez de sombra. |
| Tinta / tinta suave | `#1C1917` / `#5A534B` | 15,7:1 y 6,8:1 sobre papel. |
| Acento primario | `#B4472A` (hover `#8F3520`) | Botón primario, link activo, foco, precio destacado; máximo 1–2 usos visibles por pantalla. Texto blanco encima (5,4:1). |
| Acento secundario | `#4B5341` (oliva) | Badges y detalles; no compite con terracota. |
| Dorado | `#A8813F` | Solo líneas, sello y numeración decorativa (3,2:1, no texto chico). |
| Radios | 8–10 inputs · 12–16 cards · 20 contenedores · 999 pill en botones/chips · 50% avatares e íconos | Evitar radios >24 px en superficies grandes. |
| Sombras | `none` por defecto; hover card `0 2px 16px rgb(28 25 23 / .06)`; overlay/sheet en 3 capas suaves | Sin sombras difusas azules ni glassmorphism. |
| Tipografía | Fraunces (H1/H2, precios, numeración; `opsz` alto, tracking −0,02 a −0,04em, `tnum` en precios) · Instrument Sans (UI y cuerpo 16–17 px, line-height 1.55–1.65) | Escala display 56–96 px vs. body 16–18 px; labels 12–13 px con tracking amplio. |
| Espaciado | Base 4/8; gaps internos de card 4–8; entre cards 24; secciones 56/80/112 (mobile/tablet/desktop); contenedor 1200–1280 | Aire como jerarquía; asimetría solo en Home y ficha destacada. |
| Movimiento | 150 ms micro-feedback; 200–300 ms sheets/overlays; `cubic-bezier(.2,0,0,1)`; hover foto 250–300 ms | Solo `transform`/`opacity`; `prefers-reduced-motion` corta todo. |
| Foco | `outline: 2px solid #B4472A; outline-offset: 3px` + halo `0 0 0 4px rgb(180 71 42 / .24)` | Sobre fotos: doble anillo papel + terracota. |

## 7. Brechas detectadas en el frontend actual (solo referencia; no se modificó código)

- `frontend/src/App.jsx` redirige `/` a `/properties` y protege el catálogo con `PrivateRoute`: el MVP pide catálogo y detalle públicos.
- `PropertyCard.jsx` usa `react-responsive-carousel` con `autoPlay`, `alt="Imagen N"`, `window.confirm` y `alert()`: reemplazar por card estática, diálogo accesible y toasts.
- El contrato (`docs/03-api.md`) todavía no expone `operation`, `propertyType`, `currency`, `amenities`, `expenses` ni `sort`: diseñar los componentes para mostrarlos solo cuando existan y acordar primero esos campos con backend.
