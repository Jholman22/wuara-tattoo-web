// Convierte las fotos de ../fotos-nuevas (jpg/png/jpeg) a WebP: versión grande (1440 px) y miniatura (640 px).
// Uso: npm run fotos   (después agrega el nombre en js/gallery.js y ejecuta npm run build)
import sharp from 'sharp';
import { readdirSync, mkdirSync } from 'node:fs';
import { parse, join } from 'node:path';

const entrada = '../fotos-nuevas', salida = '../sitio/assets/img';
mkdirSync(join(salida, 't'), { recursive: true });
for (const archivo of readdirSync(entrada).filter(f => /\.(jpe?g|png)$/i.test(f))) {
  const { name } = parse(archivo);
  const base = sharp(join(entrada, archivo)).rotate();
  await base.clone().resize({ width: 1440, withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(salida, `${name}.webp`));
  await base.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 72 }).toFile(join(salida, 't', `${name}.webp`));
  console.log(`OK ${archivo} -> ${name}.webp (+ miniatura)`);
}
