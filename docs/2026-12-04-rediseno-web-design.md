# Rediseño web DevLine (v3): decisiones

**Fecha:** 2026-12-04

## Objetivo
Reemplazar devline2, que se percibía genérico y "hecho con IA", por un sitio profesional de empresa
de software. El SEO es la base desde el inicio.

## Decisiones
- **Tecnología:** PHP con plantillas y datos en arrays (sin build). Encaja con el hosting y el `mail()` actuales.
- **Identidad:** se mantiene el hexágono y el nombre. Se elimina el degradado cian→violeta.
  Paleta: papel `#F3F3F0`, tinta `#0B0F1A`, acento cobalto `#2340FF`, que es una sola variable CSS.
- **Estilo:** editorial y arquitectónico (líneas finas, órbitas, tipografía grande), basado en el hero de referencia.
  Tipografías alojadas en el servidor: Plus Jakarta Sans y JetBrains Mono.
- **Hero:** brazo robótico y brazo humano (imagen propia, partida en dos mitades) que se encuentran con una chispa.
  Sin preloader.
- **Sin dependencias JS:** las animaciones (CSS + IntersectionObserver) reemplazan a GSAP y Tailwind CDN.
- **Contenido honesto:** solo clientes, proyectos y datos reales. Se retiraron las métricas sin respaldo
  ("99.9% uptime", "+50 proyectos") y los logos de marcas que no son clientes.

## SEO
- URLs limpias, 301 desde las `.html` antiguas, una sola versión (HTTPS, sin www).
- Title, descripción, canonical y Open Graph propios en cada página.
- JSON-LD: Organization/ProfessionalService, WebSite, WebPage, BreadcrumbList, Service,
  CreativeWork, SoftwareApplication (con precios), FAQPage, Person.
- `sitemap.xml` generado desde los datos y `robots.txt`.
- Rendimiento: imágenes WebP con `srcset`, fuentes `woff2` precargadas, caché de un año con versionado.

## Migración a Astro + TypeScript (2026-12-09)
- **Motivo:** publicar en Vercel, que no ejecuta PHP de forma oficial.
- **Tecnología:** Astro en modo estático (todas las páginas son HTML generado al construir) y TypeScript estricto.
  El HTML, el CSS, las imágenes y los datos estructurados son los mismos que en la versión PHP.
- **Formulario:** función serverless en TypeScript (`api/contacto.ts`). El correo se envía con Resend
  (Vercel no tiene `mail()`). El límite por IP y el respaldo de mensajes usan Upstash Redis si está configurado.
- **Servidor:** `vercel.json` reemplaza al `.htaccess` (redirecciones 301, cabeceras de seguridad y caché).
  HTTPS y la redirección de `www` los gestiona Vercel desde la configuración de dominios.

## Animaciones con GSAP (2026-12-09)
- Se reintroduce GSAP (ScrollTrigger) **solo donde cuenta algo** y solo en las páginas que lo usan:
  la sección "Cómo trabajamos" de la portada (se fija y avanza paso a paso) y el recorrido de Nova POS
  (venta → caja → panel, con capturas reales).
- Transiciones entre páginas con View Transitions nativas del navegador, sin JavaScript.
- Se descartan a propósito el cursor personalizado, el scroll suavizado y los botones magnéticos,
  para no volver a la estética genérica del sitio anterior.
- Todo respeta "reducir movimiento" y tiene una versión estática (móvil, sin JS).

## SEO: títulos, imágenes para redes y blog (2026-12-09)
- **Títulos cortos:** los `<title>` que superaban ~60 caracteres se acortaron (portafolio, Nova POS, contacto,
  servicios con `seoTitle`), para que Google los muestre completos.
- **Imagen para redes por página:** generada al construir con satori + sharp (sin servicios externos),
  con el título de la página y, en proyectos, una captura real. Antes todas compartían la misma.
- **Blog:** colecciones de contenido de Astro con esquema validado (Zod). Cada artículo tiene Schema
  BlogPosting, fechas de publicación y actualización, RSS y entrada en el sitemap.
  Mientras no haya artículos publicados no existe `/blog` ni su enlace, para no publicar una sección vacía.
- **Primer artículo** (`web-sistema-o-app.md`) en borrador: usa solo información que ya está en el sitio;
  debe revisarlo el equipo antes de publicarlo. Los siguientes temas deberían salir de preguntas reales de clientes.

## Conversión: analítica, WhatsApp, llamada y demo de Nova POS (2026-12-11)
- **Analítica:** Vercel Web Analytics (`@vercel/analytics`, iniciado en `src/scripts/analytics.ts` para registrar URLs
  limpias). Eventos: `WhatsApp`, `Nova POS`, `Agendar llamada` y `Formulario enviado`, con `pagina` y `lugar`
  (`data-lugar`). Los eventos propios requieren el plan Pro de Vercel.
- **WhatsApp por página:** el mensaje prellenado sale de `src/lib/whatsapp.ts` (botón flotante, menú, pie y Cta).
  En móvil el botón flotante es verde y con texto.
- **Llamada de 20 minutos:** `site.booking` en `src/config.ts`. Vacío = el botón abre WhatsApp para coordinarla.
- **Demo gratis de Nova POS** (`/nova-pos#demo-gratis`): formulario propio (tipo `nova-pos-demo` en `api/contacto.ts`,
  WhatsApp obligatorio, rubro de `src/data/demo.ts`). Los textos describen las cuentas demo del panel de Nova POS
  (NovaPos-Web, `docs/saas/membresias.md`): rubro con carta de ejemplo, hasta 5 usuarios, 7/14/30 días, SUNAT beta.
