// Herramienta: hace una foto del juego para ver el resultado (AGENTS.md §5).
// Uso: npm run captura  →  capturas/captura.png
//
// Chromium corre sin GPU con --use-angle=swiftshader porque la máquina no
// tiene tarjeta gráfica (problema conocido en AGENTS.md §12).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const puerto = 5199;
const url = `http://localhost:${puerto}/`;
const destino = join(raiz, 'capturas', 'captura.png');

// Se arranca el binario de Vite con node directamente (sin shell): evita el
// aviso DEP0190 de Node y funciona igual en Windows y en Linux.
const viteBin = join(raiz, 'node_modules', 'vite', 'bin', 'vite.js');
const servidor = spawn(
  process.execPath,
  [viteBin, '--port', String(puerto), '--strictPort'],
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
  // Se espera a la señal de la propia app (primer fotograma pintado) en
  // vez de dormir un rato fijo: dormir esconde carreras y puede dar una
  // captura en negro si SwiftShader tarda.
  await pagina.waitForFunction(
    () => document.documentElement.dataset.listo === '1',
    { timeout: 30000 },
  );
  // Dos fotogramas más para que los píxeles lleguen al compositor.
  await pagina.evaluate(
    () =>
      new Promise((resolver) =>
        requestAnimationFrame(() => requestAnimationFrame(resolver)),
      ),
  );

  // Comprobación de que el lienzo existe y tiene tamaño: una captura con
  // lienzo a 0 px sería una imagen en negro "aprobada" por error.
  const lienzo = await pagina.evaluate(() => {
    const canvas = document.querySelector('canvas');
    return { ancho: canvas?.width ?? 0, alto: canvas?.height ?? 0 };
  });
  if (lienzo.ancho === 0 || lienzo.alto === 0) {
    throw new Error(`Lienzo WebGL inválido: ${JSON.stringify(lienzo)}`);
  }

  if (!existsSync(join(raiz, 'capturas'))) {
    mkdirSync(join(raiz, 'capturas'));
  }
  await pagina.screenshot({ path: destino });

  if (errores.length > 0) {
    console.error('Errores en la página:');
    for (const error of errores) console.error(` - ${error}`);
    process.exitCode = 1;
  } else {
    console.log(`Captura guardada en ${destino} (sin errores en consola)`);
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  if (navegador) await navegador.close();
  servidor.kill();
}
