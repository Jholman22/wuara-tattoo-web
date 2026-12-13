# Wuara Tattoo · Página web de portafolio

Sitio web profesional para **Wuara Tattoo** (Carlos Iván), tatuador de **Studio La Pesada Tattoo**, en Puerto Asís, Putumayo (Colombia). Presenta su trabajo en una galería por estilos (Sombras, Cover Up y Color), cuenta su historia, muestra su ubicación y permite pedir una cita por WhatsApp.

Es un sitio estático, sin frameworks, pensado para cargar rápido incluso con conexión móvil.

## Características

- Diseño propio, oscuro y de estilo urbano, pensado para que no se vea como una plantilla genérica.
- Video de portada con versión para escritorio y otra más liviana para celular.
- Galería de portafolio con miniaturas y visor ampliado (lightbox).
- Carrusel de historias y animaciones al hacer scroll.
- Botón flotante de WhatsApp y enlaces a Instagram, TikTok y Facebook.
- Adaptable a computador, tableta y celular.

## Optimización

- Fotos en WebP, con miniatura (640 px) y versión grande (1440 px).
- Videos en MP4 con versiones separadas para escritorio y móvil.
- CSS depurado con PurgeCSS y JavaScript empaquetado y minificado con esbuild.
- Fuente de títulos incluida en el sitio, sin peticiones a Google Fonts.
- Archivo `_headers` para caché de fotos, videos y fuentes (Netlify).
- Eliminadas las fotos, videos, módulos y CSS que no se usaban.

## Tecnologías

HTML5 · CSS3 · JavaScript (vanilla) · esbuild · PurgeCSS · Sharp (procesado de imágenes) · Node.js

## Estructura del proyecto

```
├── sitio/            Página lista para publicar (index.html, CSS/JS minificados, assets)
├── fuentes/          Código fuente: css/, js/ y scripts de build
├── fotos-nuevas/     Carpeta de entrada para agregar fotos al portafolio
├── server-lan.js     Servidor local para verla en el computador o en la red
├── VER WUARA EN LOCALHOST.bat   Atajo para abrir el servidor en Windows
└── LEEME.md          Guía de uso y publicación
```

## Cómo verla en local

Con Node.js instalado:

```bash
node server-lan.js
```

Luego abre `http://127.0.0.1:8787` en el navegador. En Windows también sirve el archivo `VER WUARA EN LOCALHOST.bat`.

## Cómo modificarla

```bash
cd fuentes
npm install        # una sola vez
npm run build      # regenera sitio/app.min.js y sitio/styles.min.css
npm run fotos      # procesa las fotos de fotos-nuevas/ a WebP
```

Después de cambiar el CSS o el JS, sube el número de versión (`?v=`) en `sitio/index.html` para que los visitantes no vean la versión anterior en caché. Más detalles en [LEEME.md](LEEME.md).

## Publicación

El contenido de la carpeta `sitio/` es todo lo que se necesita para publicar. Se desplegó con Netlify Drop; también funciona en GitHub Pages u otro hosting estático.

## Autor

Desarrollo y soporte: **MezaTech Solutions** · Jholman Meza, Ingeniero Electrónico.
Correo: jholmanmeza2015@gmail.com

## Derechos

El código es de autoría de MezaTech Solutions. Las fotografías, videos, logo y marca de Wuara Tattoo / Studio La Pesada Tattoo pertenecen a su titular y se muestran con su autorización. No se permite reutilizarlos sin permiso.
