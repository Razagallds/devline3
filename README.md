# DevLine — sitio web (v3)

Sitio corporativo de DevLine en PHP, sin frameworks ni dependencias.
URLs limpias, SEO técnico completo y diseño editorial: papel, tinta y un solo color de acento.

## Probar en local

```bash
php -S 127.0.0.1:8765 index.php
```

Luego abre http://127.0.0.1:8765. En Apache (XAMPP o el hosting) funciona tal cual gracias al `.htaccess`.

## Estructura

```
index.php               Enrutador: URLs limpias y redirecciones 301 desde el sitio anterior
.htaccess               HTTPS, sin www, bloqueo de carpetas internas, caché y compresión
robots.txt              Incluye la ruta del sitemap
includes/
  config.php            Datos de la empresa: correo, teléfono, WhatsApp, redes, dominio
  data/services.php     Servicios  -> /servicios/{slug}
  data/projects.php     Portafolio -> /portafolio/{slug}
  data/team.php         Equipo (página Nosotros)
  data/faq.php          Preguntas frecuentes (portada + Schema FAQPage)
  seo.php               <title>, descripción, canonical, Open Graph y JSON-LD
  partials/             Cabecera, pie, CTA, tarjetas, etc.
pages/                  Una plantilla por tipo de página (+ sitemap.xml dinámico)
api/contact.php         Formulario: validación, anti-spam, límite por IP, correo y respaldo
assets/css/app.css      Sistema de diseño (variables al inicio)
assets/js/main.js       Animaciones, menú móvil, parallax y envío del formulario
assets/img/             Imágenes WebP optimizadas (generadas)
tools/                  Scripts y fuentes originales (bloqueados al público)
storage/                Respaldo de mensajes y límite de envíos (bloqueado al público)
```

## Tareas frecuentes

**Cambiar el color de marca:** edita `--accent` al inicio de `assets/css/app.css`
(y el `fill` de `favicon.svg`).

**Agregar un proyecto al portafolio**
1. Copia las capturas a `devline2/PROYECTOS/CARPETA` y regístrala en `$projects` de `tools/build-images.php`.
2. Ejecuta `php tools/build-images.php "C:/Users/user/Desktop/devline2"`.
3. Añade la entrada en `includes/data/projects.php`.

La página, su Schema y su entrada en el sitemap se generan solas.
Los campos `challenge` y `results` son opcionales: úsalos solo con datos reales del cliente.

**Agregar o editar un servicio:** `includes/data/services.php`.

**Regenerar la imagen para redes o los logos:** abre `tools/brand-assets.html?v=og`
(o `mark`, `touch`, `logo`, `logo-dark`) y haz una captura al tamaño indicado.

## Antes de publicar

- [ ] Revisar textos, precios de Nova POS y respuestas de las preguntas frecuentes.
- [ ] Subir todo a la raíz de `dev-line.net` (reemplaza al sitio anterior; las URLs `.html` antiguas redirigen solas).
- [ ] Probar el formulario en el hosting: debe llegar a `soporte@dev-line.net`.
      Si no llega, revisar que el hosting permita `mail()` con remitente `noreply@dev-line.net`.
- [ ] Dar permisos de escritura a `storage/`.
- [ ] Google Search Console: verificar el dominio y enviar `https://dev-line.net/sitemap.xml`.
- [ ] Google Business Profile con el mismo nombre, teléfono y web (SEO local).
- [ ] Validar los datos estructurados en https://search.google.com/test/rich-results
