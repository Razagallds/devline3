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
