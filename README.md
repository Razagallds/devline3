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
  layouts/Base.astro    Cabecera, pie y <head> comunes
  components/           Hero de páginas, CTA, tarjetas de proyecto, imágenes, iconos
  pages/                Una página por ruta (+ sitemap.xml generado al construir)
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

**Cambiar el color de marca:** edita `--accent` al inicio de `src/styles/app.css`
(y el `fill` de `public/favicon.svg`).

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

**Regenerar la imagen para redes o los logos:** abre `tools/brand-assets.html?v=og`
(o `mark`, `touch`, `logo`, `logo-dark`) y haz una captura al tamaño indicado.

## Antes de publicar

- [ ] Revisar textos, precios de Nova POS y respuestas de las preguntas frecuentes.
- [ ] Configurar `RESEND_API_KEY` y verificar el dominio en Resend.
- [ ] Apuntar el dominio `dev-line.net` a Vercel (reemplaza al sitio anterior; las URLs `.html` antiguas redirigen solas).
- [ ] Probar el formulario en producción: debe llegar a `soporte@dev-line.net`.
- [ ] Google Search Console: verificar el dominio y enviar `https://dev-line.net/sitemap.xml`.
- [ ] Google Business Profile con el mismo nombre, teléfono y web (SEO local).
- [ ] Validar los datos estructurados en https://search.google.com/test/rich-results
