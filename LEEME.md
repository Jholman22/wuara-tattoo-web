# Wuara Tattoo — versión optimizada

## Para publicar en Netlify Drop
Arrastra **solo la carpeta `sitio/`** (no el .zip completo, ni `fuentes/`). Ahí ya va el archivo `_headers`
que le dice a Netlify que guarde en caché fotos, videos y fuentes.

## Para verla en tu computador
Doble clic en `VER WUARA EN LOCALHOST.bat` y abre http://127.0.0.1:8787 (sirve la carpeta `sitio/`).

## Para modificar el sitio
Edita `sitio/index.html` directamente. El CSS y el JS se generan desde `fuentes/`:

1. `cd fuentes` y `npm install` (una sola vez)
2. Cambia `fuentes/js/*.js` o `fuentes/css/todo.css`
3. `npm run build` regenera `sitio/app.min.js` y `sitio/styles.min.css`
4. Si cambias esos archivos, sube el número `?v=1` en `sitio/index.html` para que los visitantes no vean la versión vieja.

## Para agregar fotos al portafolio
1. Pon las fotos (jpg/png) en `fotos-nuevas/`
2. `cd fuentes` y `npm run fotos` crea la versión grande (1440 px) y la miniatura (640 px) en WebP dentro de `sitio/assets/img/`
3. Agrega el nombre en `fuentes/js/gallery.js` (listas `makeSingles`) y ejecuta `npm run build`

## Qué se quitó
- 12 fotos que ninguna parte de la página usaba, los videos .webm duplicados y los .mp4 móviles viejos
- Módulos que la página no usaba (efectos, «moments», pestañas, formularios, FAQ, etc.) y el CSS no usado
- La petición a Google Fonts (Lacquer ahora va dentro del sitio) y las fuentes latin-ext
- README, DESIGN.md y la carpeta .git no se publican
