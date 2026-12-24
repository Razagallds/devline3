# DevLine — sitio web (v3)

Sitio corporativo de DevLine hecho con **Astro + TypeScript**, publicado en **Cloudflare Pages** (plan gratuito).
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
public/_redirects       Cloudflare: redirecciones 301 del sitio anterior
public/_headers         Cloudflare: cabeceras de seguridad y caché
wrangler.toml           Cloudflare: bindings (Workers AI) y variables que no son secretas
tools/csp.ts            Agrega la Content-Security-Policy a dist/_headers en cada compilación
functions/api/contacto.ts  Cloudflare Pages Function del formulario (llama a api/contacto.ts)
api/contacto.ts         Lógica del formulario: validación, anti-spam, Resend, límite por IP
                        (la misma en Cloudflare, en `npm run dev` y en Vercel)
vercel.json             Equivalente de _redirects/_headers por si algún día se vuelve a Vercel
.node-version           Versión de Node para la compilación en Cloudflare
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
  scripts/sections.ts   Animaciones al hacer scroll y cielo de fondo de las secciones (GSAP)
  scripts/process.ts    Portada: "Cómo trabajamos" fijado con el scroll (GSAP ScrollTrigger)
  scripts/tour.ts       Nova POS: recorrido por las capturas al hacer scroll (GSAP ScrollTrigger)
public/                 Archivos que se sirven tal cual: imágenes WebP, fuentes, favicon, robots.txt
tools/                  Script de imágenes y fuentes originales (no se publican)
```

## Publicar en Cloudflare Pages

Plan gratuito: sin tarjeta, uso comercial permitido, ancho de banda ilimitado y 500 compilaciones al mes.

1. En [dash.cloudflare.com](https://dash.cloudflare.com): **Workers & Pages → Create → Pages →
   Connect to Git** y elige este repositorio. Rama de producción: `main`.
2. Configuración de compilación:
   - Framework preset: **Astro**
   - Build command: `npm run build`
   - Build output directory: `dist`
   - La versión de Node la toma de `.node-version` (22). Si fallara, agrega la variable `NODE_VERSION` = `22`.
3. En el proyecto, **Settings → Variables and Secrets** (entorno *Production*), agrega como *Secret*:
   - `RESEND_API_KEY` (obligatoria): crea una cuenta en [resend.com](https://resend.com), verifica el
     dominio del correo (te pide unos registros DNS, que se agregan en Cloudflare → DNS) y genera una clave.
   - Opcional, para el límite de 5 mensajes por hora por IP y un respaldo de cada mensaje: crea una base
     gratis en [upstash.com](https://upstash.com) (Redis) y agrega `UPSTASH_REDIS_REST_URL` y
     `UPSTASH_REDIS_REST_TOKEN`. Sin Redis, cada mensaje queda en los logs de la función
     (Pages → Functions → Real-time logs).
   - Opcional, para que el asistente use otra IA en lugar de Workers AI: `GEMINI_API_KEY`
     ([Google AI Studio](https://aistudio.google.com), con cuota gratis) o `ANTHROPIC_API_KEY` (Claude, de pago).
     Agrégala también en *Preview* para probarla en las ramas.
   - Opcional: `CONTACT_TO` y `CONTACT_FROM` si quieres cambiar el destinatario o el remitente.
   - Las claves van siempre como *Secret* en el panel, nunca en `wrangler.toml` (el repositorio es público).
     Lo que no es secreto (bindings y variables de texto) se define en `wrangler.toml`, no en el panel.
   Después de cambiar variables, vuelve a desplegar (Deployments → Retry deployment).
4. **Custom domains → Set up a domain**: agrega el dominio y `www`. Si el DNS del dominio está en
   Cloudflare (recomendado, gratis), los registros y el certificado HTTPS se crean solos.
   Para que `www` redirija al dominio principal, crea una regla en el dominio: **Rules → Redirect Rules**
   (plantilla "Redirect from WWW to root").
5. **Metrics → Web Analytics → Enable**: cuenta las visitas, gratis y sin cookies.
6. Cada `git push` a `main` publica el sitio; cada rama genera una vista previa en `*.pages.dev`.

**Servicios externos:** la Content-Security-Policy solo permite cargar recursos del propio sitio. Si agregas
un mapa, un video incrustado u otra analítica, añade su dominio en `tools/csp.ts` o el navegador lo bloqueará.

**Dominio `.pe`:** se compra en un registrador acreditado por PUNTO.pe (Cloudflare no vende `.pe`).
Luego, en Cloudflare **Add a domain** (plan Free) te da dos servidores de nombres
(`xxx.ns.cloudflare.com`): ponlos en el panel del registrador en lugar de los que trae.

Probar en local igual que en Cloudflare (funciones, `_redirects` y `_headers`):

```bash
npm run build
npx wrangler pages dev dist
```

Ver `.env.example` para la lista completa de variables.

## Tareas frecuentes

**Cambiar el color de marca:** al inicio de `src/styles/app.css` edita `--logo-*` (logo) y
`--accent` (texto y detalles) en los dos bloques, el claro (`:root`) y el oscuro (`:root[data-theme="dark"]`),
y ejecuta `npm run logo` si cambias el logo (`src/lib/logo.ts`). Todos los colores son variables: no escribas colores sueltos en los estilos.

**Animación del hero de la portada:** `src/scripts/hero-motion.ts` (GSAP) maneja la intro, el ambiente en bucle
(estrellas y partículas) y en qué momento va la película de los brazos: al cargar entran y forman el plasma solos, y
esperan así, con el plasma girando. Al bajar, el hero queda fijo mientras sueltan el neutrón (`src/scripts/neutron.ts`),
que baja hasta "Servicios".

- La película la descarga, decodifica y dibuja `src/scripts/film-engine.ts` en un hilo aparte (WebCodecs + WebGL).
  Tiempos y medidas del video: `src/scripts/film-config.ts`.
- Los videos (oscuro, claro y transparente) se preparan con
  `python3 tools/build-film.py oscuro.mp4 claro.mp4 transparente.webm`.
- El bucle de espera lo arma `tools/film_idle.py` a partir del segundo del video en que los brazos están casi quietos.
- La pantalla de carga (`src/scripts/loader.ts`) espera a que todo esté descargado y listo. Otros scripts pueden
  sumarse con `hold()`.
- El largo del recorrido es la altura de `.hero-track::after` en `app.css`.
- Con "reducir movimiento" o sin WebGL queda una imagen fija.
- Para revisar que la animación no salte, abre la portada con `?film=debug`: `window.__film` guarda cada posición
  dibujada (milisegundo y segundo de la película).

**Animaciones de las secciones:** `src/scripts/sections.ts` (GSAP + ScrollTrigger, en todas las páginas).
Toma el control de `data-reveal`: los títulos suben palabra por palabra, las capturas se descubren con una
cortina y tienen parallax, y las listas entran en cascada. También agrega a cada `.section` y `.product-band`
un cielo de fondo (órbitas, constelaciones y estrellas, en 3 composiciones que se alternan); para quitarlo de
una sección, ponle `data-no-sky`. Con "reducir movimiento" no hay animación y sin JavaScript se ve todo igual.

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

**Logo:** el dibujo está en `src/lib/logo.ts` y sus colores en `--logo-*` (`app.css`). `npm run logo` regenera el
favicon, los PNG sin fondo y la imagen para redes de la portada.

## Antes de publicar

- [ ] Revisar textos, precios de Nova POS y respuestas de las preguntas frecuentes.
- [ ] Configurar `RESEND_API_KEY` en Cloudflare Pages y verificar el dominio en Resend.
- [ ] Conectar el dominio en Cloudflare Pages (reemplaza al sitio anterior; las URLs `.html` antiguas redirigen solas).
- [ ] Activar Web Analytics en Cloudflare Pages (y, si quieres eventos de clic, poner el ID de GA4 en `src/config.ts`).
- [ ] Probar el formulario en producción: debe llegar a `devline100@gmail.com`.
- [ ] Google Search Console: verificar el dominio y enviar `https://devline.net.pe/sitemap.xml`.
- [ ] Google Business Profile con el mismo nombre, teléfono y web (SEO local).
- [ ] Validar los datos estructurados en https://search.google.com/test/rich-results
