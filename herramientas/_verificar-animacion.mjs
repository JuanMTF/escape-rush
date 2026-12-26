// Herramienta: comprueba que el GLB se ANIMA dentro del juego (AGENTS.md §12).
//
// Toma dos fotos de la misma escena separadas 600 ms: si las animaciones
// del personaje se reproducen, los bytes cambian (el «reposo» mueve la
// cabeza y la cadera en ese intervalo); si salen idénticas, el mixer no
// está corriendo los clips y hay que investigar.
//
// Uso (raíz del proyecto):  node herramientas/_verificar-animacion.mjs
// Salida: capturas temporales en la carpeta del sistema + veredicto.
//
// Igual que captura.mjs: Chromium sin GPU con --use-angle=swiftshader.
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const puerto = 5199;
const url = `http://localhost:${puerto}/`;

const viteBin = join(raiz, 'node_modules', 'vite', 'bin', 'vite.js');
const servidor = spawn(
  process.execPath,
  [viteBin, '--port', String(puerto), '--strictPort', '--bypass-lock'],
  { cwd: raiz, stdio: 'ignore' },
);

async function esperarServidor() {
  for (let intento = 0; intento < 60; intento += 1) {
    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((resolver) => setTimeout(resolver, 500));
    }
  }
  throw new Error('El servidor de desarrollo no arrancó en 30 s');
}

let navegador;
try {
  await esperarServidor();

  navegador = await puppeteer.launch({
    headless: true,
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--no-sandbox',
    ],
  });
  const pagina = await navegador.newPage();
  await pagina.setViewport({ width: 1280, height: 720 });

  const errores = [];
  pagina.on('console', (mensaje) => {
    if (mensaje.type() === 'error') errores.push(mensaje.text());
  });
  pagina.on('pageerror', (error) => errores.push(String(error)));

  await pagina.goto(url, { waitUntil: 'networkidle0' });
  await pagina.waitForFunction(
    () => document.documentElement.dataset.listo === '1',
    { timeout: 30000 },
  );
  await pagina.evaluate(
    () =>
      new Promise((resolver) =>
        requestAnimationFrame(() => requestAnimationFrame(resolver)),
      ),
  );

  const carpeta = mkdtempSync(join(tmpdir(), 'anim-'));
  const ruta1 = join(carpeta, 'foto1.png');
  const ruta2 = join(carpeta, 'foto2.png');

  await pagina.screenshot({ path: ruta1 });
  // 600 ms: el clip «reposo» dura 2 s y en ese tramo gira la cabeza.
  await new Promise((resolver) => setTimeout(resolver, 600));
  await pagina.screenshot({ path: ruta2 });

  const iguales = readFileSync(ruta1).equals(readFileSync(ruta2));
  console.log(iguales ? 'VEREDICTO: identicas' : 'VEREDICTO: cambian');
  console.log(
    iguales
      ? 'Las animaciones NO se estan reproduciendo en el juego.'
      : 'Hay movimiento entre fotos: la animacion se reproduce.',
  );
  console.log('Fotos en:', carpeta);

  if (errores.length > 0) {
    console.error('Errores en la pagina:');
    for (const error of errores) console.error(' -', error);
    process.exitCode = 1;
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (navegador) await navegador.close();
  servidor.kill();
}
