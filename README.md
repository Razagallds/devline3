# DevLine — sitio web (v3)

Sitio corporativo de DevLine hecho con **Astro + TypeScript**, desplegado en **Vercel**.
Las páginas se generan como HTML estático (rápidas y fáciles de indexar) y el formulario de contacto
es una función serverless en TypeScript. Diseño editorial: papel, tinta y un solo color de acento.

## Probar en local

Requiere Node.js 22.23.4 o superior.

```bash
npm install
npm run dev
```

Luego abre http://localhost:4321. El formulario funciona también en local: sin `RESEND_API_KEY`,
el correo se muestra en la consola en vez de enviarse.

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Genera el sitio en `dist/` |
| `npm run preview` | Sirve `dist/` para revisarlo antes de publicar |
| `npm run check` | Revisa los tipos de TypeScript y las plantillas `.astro` |
| `npm run images -- "ruta/a/devline2"` | Convierte capturas y fotos a WebP (ver abajo) |

## Estructura

```
astro.config.ts         Configuración de Astro (URLs sin barra final, formulario en modo dev)
vercel.json             Redirecciones 301 del sitio anterior, cabeceras de seguridad y caché
api/contacto.ts         Formulario (Vercel Function): validación, anti-spam, Resend, límite por IP
src/
  config.ts             Datos de la empresa: correo, teléfono, WhatsApp, redes, dominio
  data/services.ts      Servicios  -> /servicios/{slug}
  data/projects.ts      Portafolio -> /portafolio/{slug}
  data/team.ts          Equipo (página Nosotros)
  data/faq.ts           Preguntas frecuentes (portada + Schema FAQPage)
  lib/seo.ts            <title>, descripción, Open Graph y JSON-LD
  lib/og.ts             Imagen para redes (1200x630) de cada página, generada al construir
  content/blog/         Artículos del blog en Markdown -> /blog/{nombre-del-archivo}
  layouts/Base.astro    Cabecera, pie y <head> comunes
  components/           Hero de páginas, CTA, tarjetas de proyecto, imágenes, iconos
  pages/                Una página por ruta (+ sitemap.xml, rss.xml y og/*.png generados al construir)
  styles/app.css        Sistema de diseño (variables al inicio)
  scripts/main.ts       Animaciones, menú móvil, parallax y envío del formulario
  scripts/process.ts    Portada: "Cómo trabajamos" fijado con el scroll (GSAP ScrollTrigger)
  scripts/tour.ts       Nova POS: recorrido por las capturas al hacer scroll (GSAP ScrollTrigger)
public/                 Archivos que se sirven tal cual: imágenes WebP, fuentes, favicon, robots.txt
tools/                  Script de imágenes y fuentes originales (no se publican)
```

## Publicar en Vercel

1. En Vercel, **Add New → Project** e importa este repositorio de GitHub.
   Vercel detecta Astro solo; no hay que cambiar el comando de build ni la carpeta de salida.
2. En **Settings → Environment Variables**, agrega:
   - `RESEND_API_KEY` (obligatoria): crea una cuenta en [resend.com](https://resend.com),
     verifica el dominio `dev-line.net` (te pide unos registros DNS) y genera una clave.
   - Opcional, para el límite de 5 mensajes por hora por IP y un respaldo de cada mensaje:
     crea una base **Upstash Redis** desde el Marketplace de Vercel (plan gratis) y conéctala al proyecto.
     Vercel agrega las variables solo. Sin Redis, cada mensaje queda registrado en los logs de la función.
   - Opcional: `CONTACT_TO` y `CONTACT_FROM` si quieres cambiar el destinatario o el remitente.
3. En **Settings → Domains**, agrega `dev-line.net` y `www.dev-line.net`, y marca `dev-line.net`
   como principal (Vercel redirige `www` y fuerza HTTPS solo).
4. Cada `git push` a la rama principal publica el sitio; cada rama o pull request genera una vista previa.

Ver `.env.example` para la lista completa de variables.

## Tareas frecuentes

**Cambiar el color de marca:** al inicio de `src/styles/app.css` edita `--brand` (núcleo del logo) y
`--accent` (texto y detalles) en los dos bloques, el claro (`:root`) y el oscuro (`:root[data-theme="dark"]`),
y el `fill` de `public/favicon.svg`. Todos los colores son variables: no escribas colores sueltos en los estilos.

**Animación del hero de la portada:** `src/scripts/hero-motion.ts` (GSAP). Intro de ~2.6 s y luego un ambiente
en bucle (brazos, chispa, estrellas, partículas) que se pausa fuera de pantalla. Con "reducir movimiento" o si el
script no carga, `main.ts` muestra el hero con la entrada simple de CSS. Los tiempos están en la línea de tiempo `intro`.

**Modo claro / oscuro:** el botón sol/luna de la cabecera cambia `<html data-theme>`. La elección se guarda en
`localStorage` (`devline-theme`); sin elección, el sitio sigue al sistema. Un script en línea de `Base.astro`
lo aplica antes de pintar (sin parpadeo) y `src/scripts/theme.ts` maneja el botón y avisa con el evento
`devline:theme`. Las bandas oscuras (Nova POS, llamada final, pie) usan `--night`, que en oscuro sube a azul marino.

**Agregar un proyecto al portafolio**
1. Copia las capturas a `devline2/PROYECTOS/CARPETA` y regístrala en `projects` de `tools/build-images.ts`.
2. Ejecuta `npm run images -- "C:/Users/user/Desktop/devline2"`.
3. Añade la entrada en `src/data/projects.ts`.

La página, su Schema y su entrada en el sitemap se generan solas.
Los campos `challenge` y `results` son opcionales: úsalos solo con datos reales del cliente.

**Agregar o editar un servicio:** `src/data/services.ts`.

**Animaciones:** las transiciones entre páginas son CSS nativo (`@view-transition` en `app.css`).
GSAP solo se carga en la portada y en Nova POS. Todas las animaciones se desactivan si el sistema
tiene activado "reducir movimiento", y en móvil se usa la versión estática.

**Escribir un artículo del blog**
1. Crea `src/content/blog/mi-articulo.md` (el nombre del archivo es la URL: `/blog/mi-articulo`).
   Usa `web-sistema-o-app.md` como plantilla. Campos del encabezado:
   - `title` (obligatorio) y `seoTitle` (opcional, máx. 50 caracteres, para Google si el título es largo).
   - `description` (70–160 caracteres), `pubDate` y, si lo actualizas, `updatedDate`.
   - `author` (opcional: `leandro`, `mishal` o `david`), `tags` y `services` (slugs de servicios relacionados).
   - `draft: true` mientras lo escribes: se ve en `npm run dev`, pero no se publica.
2. Cambia a `draft: false` para publicarlo. El enlace "Blog" del pie, `/blog`, el RSS,
   el sitemap y la imagen para redes aparecen solos con el primer artículo publicado.

`npm run check` avisa si falta un campo o si la descripción es demasiado corta o larga.

**Títulos en Google:** cada página arma su `<title>` como "Título | DevLine". Si el título visible
es largo, usa `seoTitle` (servicios y blog) para que Google no lo corte (~60 caracteres en total).

**Imágenes para redes (WhatsApp, LinkedIn, Facebook):** cada página tiene la suya, generada al construir
en `/og/...png` con su título y, en el portafolio, una captura del proyecto (`src/lib/og.ts`).
La portada usa la imagen fija `public/assets/img/brand/og-default.jpg`.

**Capturas de Nova POS en modo claro y oscuro:** cada captura existe en dos versiones,
`{n}-{ancho}.webp` (tema claro de NovaPos) y `{n}-dark-{ancho}.webp` (tema "NovaPos", azul noche con cian,
el que va con el logo). `NovaShot.astro` pone las dos y `ShotTheme.astro` es el selector "Claro / Oscuro"
de la página de Nova POS; sin elección propia, las capturas siguen el tema del sitio.
La portada usa la oscura porque su banda es oscura.

**Video de demostración de Nova POS:** `public/assets/video/nova-pos-demo.{webm,mp4}` y su póster
`public/assets/img/work/nova-pos/demo-poster.webp`. Es una grabación de NovaPos Web con sus datos de prueba
(Playwright + ffmpeg). Si cambias el video, actualiza la duración en `nova-pos.astro` (texto y Schema VideoObject).

**Regenerar la imagen para redes de la portada o los logos:** abre `tools/brand-assets.html?v=og`
(o `mark`, `touch`, `logo`, `logo-dark`) y haz una captura al tamaño indicado.

## Antes de publicar

- [ ] Revisar textos, precios de Nova POS y respuestas de las preguntas frecuentes.
- [ ] Configurar `RESEND_API_KEY` y verificar el dominio en Resend.
- [ ] Apuntar el dominio `dev-line.net` a Vercel (reemplaza al sitio anterior; las URLs `.html` antiguas redirigen solas).
- [ ] Probar el formulario en producción: debe llegar a `soporte@dev-line.net`.
- [ ] Google Search Console: verificar el dominio y enviar `https://dev-line.net/sitemap.xml`.
- [ ] Google Business Profile con el mismo nombre, teléfono y web (SEO local).
- [ ] Validar los datos estructurados en https://search.google.com/test/rich-results
