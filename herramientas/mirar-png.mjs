// Mira un PNG en texto: rejilla de colores ASCII para verificar la captura
// sin depender de la herramienta de imágenes.
// Uso:
//   node herramientas/mirar-png.mjs capturas/captura.png
//   node herramientas/mirar-png.mjs capturas/captura.png --color 68 149 106 25
// El segundo modo busca un color concreto (r g b [tolerancia]) y devuelve
// cuántos píxeles hay y en qué rectángulo: sirve para comprobar que una
// pieza concreta (el cartel de la farmacia, p. ej.) sale en pantalla.
import { readFileSync } from 'node:fs';

const ruta = process.argv[2] ?? 'capturas/captura.png';
const modoColor = process.argv[3] === '--color';
const buscado = modoColor
  ? {
      r: Number(process.argv[4]),
      g: Number(process.argv[5]),
      b: Number(process.argv[6]),
      tolerancia: process.argv[7] === undefined ? 20 : Number(process.argv[7]),
    }
  : null;
const png = readFileSync(ruta);

// Descompresión PNG mínima con las APIs de Node (sin dependencias).
const { inflateSync } = await import('node:zlib');

let pos = 8;
let ancho = 0;
let alto = 0;
let tipo = 0;
const datos = [];
while (pos < png.length) {
  const largo = png.readUInt32BE(pos);
  const tipoChunk = png.toString('ascii', pos + 4, pos + 8);
  const cuerpo = png.subarray(pos + 8, pos + 8 + largo);
  if (tipoChunk === 'IHDR') {
    ancho = cuerpo.readUInt32BE(0);
    alto = cuerpo.readUInt32BE(4);
    tipo = cuerpo[9];
  } else if (tipoChunk === 'IDAT') {
    datos.push(cuerpo);
  } else if (tipoChunk === 'IEND') {
    break;
  }
  pos += 12 + largo;
}
if (tipo !== 6 && tipo !== 2) {
  console.error(`Tipo de PNG no soportado: ${tipo} (solo RGB/RGBA)`);
  process.exit(1);
}
const canales = tipo === 6 ? 4 : 3;
const bruto = inflateSync(Buffer.concat(datos));

// Desentrelazado + filtro por fila.
const bpp = canales;
const filaTam = ancho * bpp;
const salida = Buffer.alloc(alto * filaTam);
let entrada = 0;
for (let y = 0; y < alto; y += 1) {
  const filtro = bruto[entrada];
  entrada += 1;
  const fila = bruto.subarray(entrada, entrada + filaTam);
  entrada += filaTam;
  const anterior =
    y > 0 ? salida.subarray((y - 1) * filaTam, y * filaTam) : null;
  const actual = salida.subarray(y * filaTam, (y + 1) * filaTam);
  for (let x = 0; x < filaTam; x += 1) {
    const izq = x >= bpp ? actual[x - bpp] : 0;
    const arr = anterior ? anterior[x] : 0;
    const arrIzq = anterior && x >= bpp ? anterior[x - bpp] : 0;
    let v = fila[x];
    if (filtro === 1) v += izq;
    else if (filtro === 2) v += arr;
    else if (filtro === 3) v += (izq + arr) / 2;
    else if (filtro === 4) {
      const p = izq + arr - arrIzq;
      const pa = Math.abs(p - izq);
      const pb = Math.abs(p - arr);
      const pc = Math.abs(p - arrIzq);
      v += pa <= pb && pa <= pc ? izq : pb <= pc ? arr : arrIzq;
    }
    actual[x] = v & 255;
  }
}

// Búsqueda de un color concreto (modo --color): cuenta píxeles y su caja.
if (buscado !== null) {
  let cuenta = 0;
  let minX = ancho;
  let maxX = -1;
  let minY = alto;
  let maxY = -1;
  for (let y = 0; y < alto; y += 1) {
    for (let x = 0; x < ancho; x += 1) {
      const i = (y * ancho + x) * bpp;
      if (
        Math.abs(salida[i] - buscado.r) <= buscado.tolerancia &&
        Math.abs(salida[i + 1] - buscado.g) <= buscado.tolerancia &&
        Math.abs(salida[i + 2] - buscado.b) <= buscado.tolerancia
      ) {
        cuenta += 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const descripcion = `rgb(${buscado.r},${buscado.g},${buscado.b}) ±${buscado.tolerancia}`;
  if (cuenta === 0) {
    console.log(`${descripcion} → 0 píxeles (NO se ve)`);
  } else {
    console.log(
      `${descripcion} → ${cuenta} píxeles · rectángulo x ${minX}..${maxX}, y ${minY}..${maxY}`,
    );
  }
  process.exit(0);
}

// Rejilla: un carácter por celda, coloreado según el color dominante.
const COLS = 64;
const FILAS = 20;
const nombre = (r, g, b) => {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  if (max - min < 25) return max > 180 ? '.' : max > 90 ? ':' : '#'; // gris/cielo
  if (r > g && r > b) return g > b + 30 ? 'R' : 'r'; // rojo/marrón
  if (b > r && b > g) return 'B'; // azul
  if (g > r && g > b) return 'G'; // verde
  if (r > 150 && g > 120 && b < 100) return 'Y'; // amarillo/dorado
  return '?';
};
let mapa = `PNG ${ancho}x${alto} · rejilla ${COLS}x${FILAS}\n`;
for (let fy = 0; fy < FILAS; fy += 1) {
  let linea = '';
  for (let fx = 0; fx < COLS; fx += 1) {
    const x = Math.floor(((fx + 0.5) / COLS) * ancho);
    const y = Math.floor(((fy + 0.5) / FILAS) * alto); // fy = 0 → arriba
    const i = (y * ancho + x) * bpp;
    linea += nombre(salida[i], salida[i + 1], salida[i + 2]);
  }
  mapa += linea + '\n';
}
console.log(mapa);
