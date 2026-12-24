// Muestra valores RGB concretos de un PNG para verificar de qué color es
// cada zona sin depender de la herramienta de imágenes.
// Uso: node herramientas/muestrear-png.mjs capturas/captura.png
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const ruta = process.argv[2] ?? 'capturas/captura.png';
const png = readFileSync(ruta);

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
const canales = tipo === 6 ? 4 : 3;
const bruto = inflateSync(Buffer.concat(datos));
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

const leer = (px, py) => {
  const i = (py * ancho + px) * bpp;
  return [salida[i], salida[i + 1], salida[i + 2]];
};

// Con `x y` sueltas se muestrean esos píxeles concretos; sin ellas, una
// rejilla fija de puntos de referencia.
const puntos =
  process.argv.length >= 5
    ? [
        ['pedido', Number(process.argv[3]), Number(process.argv[4])],
        ...process.argv.slice(5).reduce((lista, valor, i, resto) => {
          if (i % 2 === 0 && resto[i + 1] !== undefined) {
            lista.push(['pedido', Number(valor), Number(resto[i + 1])]);
          }
          return lista;
        }, /** @type {[string, number, number][]} */ ([])),
      ]
    : [
        ['esquina sup-izq (cielo?)', 20, 20],
        ['centro', Math.floor(ancho / 2), Math.floor(alto / 2)],
        [
          'centro-abajo (suelo?)',
          Math.floor(ancho / 2),
          Math.floor(alto * 0.8),
        ],
        ['centro-arriba', Math.floor(ancho / 2), Math.floor(alto * 0.15)],
        ['abajo-izq', Math.floor(ancho * 0.15), Math.floor(alto * 0.9)],
        ['abajo-der', Math.floor(ancho * 0.85), Math.floor(alto * 0.9)],
        ['centro-der', Math.floor(ancho * 0.75), Math.floor(alto * 0.55)],
        ['centro-izq', Math.floor(ancho * 0.25), Math.floor(alto * 0.55)],
      ];
for (const [nombre, x, y] of puntos) {
  const [r, g, b] = leer(x, y);
  console.log(
    `${nombre.padEnd(26)} (${String(x).padStart(4)},${String(y).padStart(3)}) → rgb(${r},${g},${b})`,
  );
}
