# Sistema de diseño — «Atelier Inmobiliario»

> Aplicación de la skill `SKILLS.md` (frontend-design) al producto.

## 1. Brief

| Pregunta | Respuesta |
|----------|-----------|
| **Propósito** | Catálogo editorial de propiedades con gestión por roles. Debe sentirse como una revista de arquitectura, no como un panel SaaS. |
| **Audiencia** | Compradores/alquiladores curiosos y agentes inmobiliarios. El visitante debe poder explorar sin registrarse. |
| **Tono** | **Editorial / boutique atelier**: papel cálido, tipografía serif de alto contraste, acentos terracota, aire, asimetría controlada. |
| **Diferenciación** | La composición tipo revista: numeración de fichas, precios en serif de gran tamaño, etiquetas con tracking amplio y un sello circular «ATELIER» que rompe la grilla. |
| **Restricciones** | React + Tailwind, responsive, accesible, sin dependencias de UI pesadas. |

**Anti-objetivos:** gradientes violeta, tarjetas glassmorphism, tipografía Inter/Roboto, sombras difusas azules, layout centrado simétrico.

## 2. Paleta

| Token | Hex | Uso |
|-------|-----|-----|
| `--paper` | `#F7F2E8` | Fondo principal (papel) |
| `--paper-2` | `#EFE7D7` | Superficies alternas |
| `--ink` | `#1C1917` | Texto principal |
| `--ink-soft` | `#5A534B` | Texto secundario |
| `--terracotta` | `#B4472A` | Acento primario, CTA |
| `--terracotta-dark` | `#8F3520` | Hover |
| `--olive` | `#4B5341` | Acento secundario, badges |
| `--gold` | `#A8813F` | Detalles, líneas, sello |
| `--line` | `#D8CDB8` | Bordes |
| `--danger` | `#9B2C2C` | Errores y borrado |
| `--success` | `#3F6B4F` | Confirmaciones |

Contraste: `ink` sobre `paper` ≈ 14:1; `terracotta` sobre `paper` ≈ 5.2:1 (AA para texto grande y botones).

## 3. Tipografía

- **Display**: `Fraunces` (serif variable, `opsz`, itálica para énfasis).
- **UI/texto**: `Instrument Sans` (grotesca humanista, no genérica).
- Escala fluida con `clamp()`:
  - `--step--1`: 0.8125rem (labels, tracking 0.14em, mayúsculas)
  - `--step-0`: 1rem
  - `--step-1`: 1.25rem
  - `--step-2`: 1.75rem
  - `--step-3`: 2.5rem
  - `--step-4`: clamp(3rem, 6vw, 5.5rem)
- Titulares con `font-variation-settings: "opsz" 96`, `line-height: 0.95`, tracking negativo.
- Precios y numeración en Fraunces con `font-feature-settings: "tnum"`.

## 4. Layout y composición

- Contenedor máximo `1280px`, padding lateral `clamp(1.25rem, 5vw, 4rem)`.
- **Hero asimétrico**: 7/5 con titular a la izquierda y ficha destacada desplazada/rotada a la derecha; sello circular superpuesto.
- **Grilla de propiedades**: 12 columnas; las tarjetas respetan una retícula, pero la primera del listado ocupa 2 columnas en desktop (`featured`).
- Numeración editorial `01 / 02 / 03` en cada ficha.
- Líneas horizontales de 1px como separadores; evitar sombras fuertes (máximo una sombra suave en hover).
- Textura de papel sutil con gradientes radiales y `background-blend-mode`.

## 5. Componentes

| Componente | Especificación |
|------------|----------------|
| `Navbar` | Fondo papel translúcido, borde inferior, wordmark «ATELIER / INMOB», badge de rol, menú móvil accesible. |
| `Button` | Variantes `primary` (terracota sólido), `ghost` (borde ink), `danger` (outline rojo). Radio `999px`, mayúsculas 0.08em, transición 180ms. |
| `Field` | Label superior en mayúsculas, borde inferior (no caja) en formularios editoriales; foco con línea terracota y `outline-offset`. |
| `PropertyCard` | Imagen 4:3, número de ficha, título serif, ubicación, precio grande, chips de dorm./baños, acciones reveladas con `focus-within`. |
| `PropertyDetail` | Galería principal + miniaturas, bloque sticky con precio y CTA de contacto, ficha técnica en tabla. |
| `EmptyState` | Ilustración geométrica CSS, mensaje y CTA. |
| `Toast` | Esquina inferior derecha, borde izado, `aria-live="polite"`. |
| `Badge` | Fondo oliva/terracota al 12 %, texto sólido, tracking amplio. |
| `Spinner` | Línea giratoria minimalista, no círculo azul. |

## 6. Movimiento

- Entrada de página: `fade-up` 500ms con `stagger` de 60ms por ficha (`animation-delay` por índice, máximo 8).
- Hover de tarjeta: imagen `scale(1.03)`, título subrayado, 300ms `ease-out`.
- Micro-interacción del sello: rotación lenta infinita de 40s (solo desktop).
- `prefers-reduced-motion: reduce` desactiva todas las animaciones y transiciones no esenciales.
- Nada de parallax ni animaciones que bloqueen lectura.

## 7. Accesibilidad

- HTML semántico (`header`, `nav`, `main`, `section`, `article`).
- Todos los inputs con `id` + `htmlFor`; errores con `aria-describedby` y `role="alert"`.
- Foco visible: `outline: 2px solid var(--terracotta); outline-offset: 3px`.
- Contraste mínimo AA; iconos decorativos con `aria-hidden`.
- Botones con texto o `aria-label`; imágenes con `alt` descriptivo.
- Formularios: `autocomplete` correcto, `aria-invalid`, mensajes claros.
- Navegación por teclado en menú móvil y galería.

## 8. Responsive

| Breakpoint | Comportamiento |
|------------|----------------|
| `< 640px` | Una columna, hero apilado, acciones siempre visibles, nav colapsada. |
| `640–1024px` | Dos columnas, hero 1 columna con ficha debajo. |
| `> 1024px` | Hero 7/5, grilla 3 columnas con primera ficha destacada. |
| `> 1280px` | Contenedor 1280px, tipografía display a 5.5rem. |

## 9. Antes / después

| Antes | Después |
|-------|---------|
| Fondo `slate-900` + acentos `blue-600` (estética SaaS genérica). | Papel cálido, tinta, terracota y oliva con textura. |
| Tipografía del sistema. | Fraunces + Instrument Sans. |
| Tarjetas uniformes en grilla 4×. | Composición editorial con ficha destacada, numeración y sello. |
| Carrusel pesado dentro de cada tarjeta. | Imagen principal + galería dedicada en el detalle. |
| Formularios en cajas azules. | Formularios de líneas, labels tracked, foco terracota. |
| Acciones con `alert()`/`confirm()`. | Toasts y diálogo de confirmación propio. |

## 10. Implementación

- Tokens en `frontend/src/styles/index.css` (`:root`).
- Tailwind extendido con colores, fuentes, sombras y radios.
- Componentes UI reutilizables en `components/ui/`.
- Utilidad `.reveal` para entrada escalonada; animaciones definidas en CSS para respetar reduced-motion.
- Sin fuentes locales: Google Fonts con `display=swap` y fallback `Georgia`/`ui-sans-serif`.

## 11. Estado implementado (2026-12-15) — «Híbrido editorial + portal»

La dirección final combina la identidad editorial del Atelier con patrones de portal de alto rendimiento, según la investigación de `docs/ux-research.md`:

- **Tokens reales** en `frontend/src/styles/index.css` (`@theme` de Tailwind 4): `paper #F7F2E8`, `paper-2 #EFE7D7`, `surface #FFFDF8`, `ink #1C1917`, `ink-soft #5A534B`, `terracotta #B4472A`, `olive #4B5341`, `gold #A8813F`, `line #D8CDB8`, `danger #9B2C2C`, `success #3F6B4F`; Fraunces + Instrument Sans.
- **Home**: hero asimétrico 7/5, H1 «Tu próxima dirección empieza acá.», buscador en tarjeta con toggle Comprar/Alquilar + ubicación + tipo + moneda + precio máximo, composición editorial con imágenes reales de la propiedad destacada, sello circular giratorio y ficha flotante; secciones «Selección de la semana», «Explorá por tipo», «Barrios para explorar» y CTA para publicar.
- **Catálogo**: sidebar sticky de filtros en desktop, bottom sheet con CTA sticky y conteo en mobile, chips de filtros activos removibles, orden, paginación, skeletons, estado vacío con limpieza y error con reintento; estado en la URL con claves en español (`busqueda`, `operacion`, `tipo`, `moneda`, `precioMin`, `precioMax`, `dormitorios`, `banos`, `amenities`, `destacadas`, `orden`, `pagina`).
- **Cards**: imagen 4:3 sin carrusel, corazón 44×44 accesible (`aria-pressed`), badges Venta/Alquiler + Destacado, ubicación, título Fraunces, tipo, specs, precio grande tabular con `/ mes` y expensas, fecha relativa.
- **Detalle**: galería manual con miniaturas, contador y lightbox accesible (Esc/flechas), ficha técnica en `<dl>`, descripción, comodidades, ubicación + Google Maps, anunciante, CTA WhatsApp sticky (sidebar desktop / barra inferior mobile), favoritos, acciones de dueño/admin con confirmación accesible y propiedades similares.
- **Wizard de publicación** en 3 pasos con stepper `aria-current="step"`, validación Zod por paso, resumen de errores con salto al campo, borrador local (autosave 600 ms + restaurar/descartar), vista previa en vivo y uploader Cloudinary con fallback por URL.
- **Auth, perfil, panel, favoritos, 404**: split editorial en login/registro, validación en cliente, cuentas demo opcionales por flag, perfil editable + cambio de contraseña, panel de gestión con filas y diálogo `role="alertdialog"`, favoritos honestos («se guardan en este navegador»), 404 con sello «Esta página se mudó.».
- **Accesibilidad y movimiento**: skip link, foco visible, labels + `htmlFor` + `aria-describedby`/`aria-invalid`/`role="alert"`, diálogos con focus trap y devolución de foco, `prefers-reduced-motion` desactiva animaciones, imágenes lazy + `aspect-ratio` + fallback, títulos de documento por página.
