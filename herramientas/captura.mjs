// Herramienta: hace una foto del juego para ver el resultado (AGENTS.md §5).
// Uso: npm run captura  →  capturas/captura.png
//      npm run captura -- primera  →  capturas/captura-primera.png
//      npm run captura -- mercado  →  capturas/captura-mercado.png
//      npm run captura -- corriendo  →  capturas/captura-corriendo.png
// (S03: `primera` pulsa el botón de ajustes de cámara; `mercado` entra en
// la vista libre desde la posición que manda la URL, para revisar las
// tiendas y los puestos sin tener que jugar el nivel. S03b: `corriendo`
// mantiene pulsada la W para fotografiar a Tavi en carrera, que es lo
// que comprueba la animación de correr y la sombra en el suelo.)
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
const urlBase = `http://localhost:${puerto}/`;

// Argumento opcional: ninguno (jugador), `primera`, `mercado`, `fuente`
// o `corriendo`.
const argumento = process.argv[2];
const argumentos = ['primera', 'mercado', 'corriendo', 'fuente'];
if (argumento !== undefined && !argumentos.includes(argumento)) {
  console.error(
    `Argumento desconocido: "${argumento}". Uso: npm run captura [-- primera|mercado|fuente|corriendo]`,
  );
  process.exit(1);
}
const nombreFichero =
  argumento === undefined ? 'captura.png' : `captura-${argumento}.png`;
const destino = join(raiz, 'capturas', nombreFichero);

// La vista de revisión (`src/escena/vista-revision.ts`) se pide en la URL:
// así la foto del mercado sale SIEMPRE desde el mismo sitio, sin depender
// de lo que tarde el vuelo libre (con SwiftShader los fotogramas van a
// ~10/s y por eso los pulsos de teclas desembocaban en sitios distintos).
//   camara=4,3,-27 → a la altura de los ojos, en el centro del mercado y
//                    a la derecha del árbol del patio (que está en 0,−28:
//                    si la cámara sale en 0, sale DENTRO de la copa).
//   giro=90         → mirando a +X, que es donde está la juguetería; los
//                    puestos de z = −24 y z = −30 enmarcan la fachada.
//   `fuente` (2026-12-27): desde la calle (z = 74) mirando a +Z, donde
//                    está la losa resbaladiza con la fuente maya (z = 86).
const VISTAS = {
  mercado: `${urlBase}?camara=4,3,-27&giro=90`,
  fuente: `${urlBase}?camara=0,4,74&giro=0`,
};
const url = VISTAS[argumento] ?? urlBase;

// Se arranca el binario de Vite con node directamente (sin shell): evita el
// aviso DEP0190 de Node y funciona igual en Windows y en Linux.
// `--bypass-lock`: la captura usa el puerto 5199, pero Vite bloquea el
// arranque si hay otro servidor del proyecto (el `npm run dev` que tenga
// abierto el usuario). Sin esta bandera la captura falla siempre que se
// está revisando el juego en el navegador.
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

  if (argumento === 'primera') {
    // Se pulsa el botón de ajustes (`src/ui/ajustes.ts`) y se dejan dos
    // fotogramas para que la cámara nueva llegue al compositor.
    await pagina.click('[data-ajuste="camara"]');
    // Comprobación de que el clic ha hecho efecto: si no, la foto saldría
    // en tercera persona diciendo que es de primera.
    const etiqueta = await pagina.$eval(
      '[data-ajuste="camara"]',
      (elemento) => elemento.textContent ?? '',
    );
    if (!etiqueta.includes('primera')) {
      throw new Error(`El botón de cámara no cambió (sigue en "${etiqueta}")`);
    }
    // Dos fotogramas y además una espera: con SwiftShader (sin GPU) el
    // lienzo puede llegar un fotograma tarde al compositor y la foto
    // saldría con la cámara anterior aunque el juego ya haya cambiado.
    await pagina.evaluate(
      () =>
        new Promise((resolver) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => setTimeout(resolver, 250)),
          ),
        ),
    );
  }

  // Vistas que usan la posición de la URL: hay que entrar en la vista
  // libre para que la cámara la coja (`crearCamaraVuelo` la lee al
  // crearse). Mercado (S03) y fuente maya (2026-12-27).
  if (argumento === 'mercado' || argumento === 'fuente') {
    // La posición ya viene dada por la URL (vista de revisión): solo
    // hay que entrar en la vista libre para que la cámara la coja.
    await pagina.keyboard.press('KeyV');
    // Comprobación: si V no ha hecho efecto, la foto saldría en tercera
    // persona y no se vería la tienda.
    const estado = await pagina.evaluate(() => ({
      busca: location.search,
      libre: [...document.querySelectorAll('.ayuda-vuelo')].some(
        (elemento) =>
          !elemento.hidden &&
          (elemento.textContent ?? '').includes('Vista libre'),
      ),
    }));
    if (!estado.libre) {
      throw new Error(`La vista libre no se activó (URL: "${estado.busca}")`);
    }
    await pagina.evaluate(
      () =>
        new Promise((resolver) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => setTimeout(resolver, 250)),
          ),
        ),
    );
  }

  // Cada modo puede decidir cuándo disparar la foto (el de `corriendo`
  // la hace con la tecla pulsada); por defecto se dispara al final.
  let fotografiado = false;

  if (argumento === 'corriendo') {
    // La W se MANTIENE pulsada (no `press`, que con SwiftShader a ~10
    // fps solo daría un fotograma de intención): Tavi acelera, sale del
    // disco y corre por la calle. La foto se dispara CON LA TECLA AÚN
    // PULSADA: si se suelta antes, la deceleración (24 m/s²) lo frena
    // en 0,25 s y la foto sale en reposo (así salió la primera: mirada,
    // corregida el 25-12).
    await pagina.keyboard.down('KeyW');
    await new Promise((resolver) => setTimeout(resolver, 1600));
    await pagina.screenshot({ path: destino });
    fotografiado = true;
    await pagina.keyboard.up('KeyW');
  }

  if (!fotografiado) {
    if (!existsSync(join(raiz, 'capturas'))) {
      mkdirSync(join(raiz, 'capturas'));
    }
    await pagina.screenshot({ path: destino });
  }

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
