import { arrancarBucle } from './escena/bucle';
import { crearCamaraJugador } from './escena/camara-jugador';
import { crearEscena } from './escena/escena';
import { crearModosDeVista } from './escena/modos';
import { crearMundo } from './fisica/mundo';
import { crearControladorJugador } from './jugador/controlador';
import { crearEntrada, type Entrada } from './jugador/entrada';
import { crearVistaJugador } from './jugador/vista';
import { sortearAzar } from './mapa/azar';
import { cargarModelos, construirNivel } from './mapa/cargador';
import { NIVEL_1 } from './mapa/nivel-1';
import { pasoLogico, tiempoTranscurrido } from './partida/logica';
import { mostrarAjustesCamara } from './ui/ajustes';
import { mostrarAyudaJugador } from './ui/ayuda-jugador';
import { mostrarAyudaVuelo } from './ui/ayuda-vuelo';

const contenedor = document.getElementById('juego');
if (contenedor === null) {
  throw new Error('Falta el contenedor #juego en index.html');
}

// Los modelos GLB (rocas, árboles...) se leen de disco: se esperan aquí,
// antes de montar el nivel. El nivel sigue siendo solo datos.
const modelos = await cargarModelos();

// Los tiempos de los cruces se sortean al arrancar (petición del usuario
// del 2026-12-20: "un paso aleatorio para que piensen un poco"): mismos
// datos, ritmo distinto en cada partida. Con la semilla guardada, la
// carrera se puede repetir igual (ver `mapa/azar.ts`).
const nivel = construirNivel(sortearAzar(NIVEL_1, Date.now()), modelos);

const { renderer, escena, camara } = crearEscena(
  contenedor,
  NIVEL_1.sombra.centro,
);
escena.add(nivel.grupo);

// Mundo de físicas con el suelo y los muros del nivel (S03, Rapier).
const mundo = await crearMundo(NIVEL_1);

// El jugador empieza sobre el disco de salida: los datos lo traen como
// marca de tipo 'salida' y ahí están sus pies.
const marcaSalida = NIVEL_1.marcas.find((marca) => marca.tipo === 'salida');
if (marcaSalida === undefined) {
  throw new Error(`El nivel ${NIVEL_1.id} no tiene marca de salida`);
}

const controlador = crearControladorJugador(mundo, marcaSalida.posicion);

// Presentación: Tavi (GLB con animaciones, con la cápsula de respaldo si
// falta el modelo) y la cámara (D003: tercera por defecto, primera desde
// el botón de ajustes).
const vista = await crearVistaJugador();
escena.add(vista.grupo);
vista.sincronizar(controlador.estado());

const entrada = crearEntrada(renderer.domElement);
const camaraJugador = crearCamaraJugador(camara, 'tercera');
// Se coloca ya en su sitio: si no, el primer fotograma (el que espera la
// herramienta de captura) saldría con la vista aérea del nivel.
camaraJugador.situar(controlador.estado());

const ayudaJugador = mostrarAyudaJugador(contenedor);
const ayudaVuelo = mostrarAyudaVuelo(contenedor);
const ajustes = mostrarAjustesCamara(
  contenedor,
  () => camaraJugador.alternar(),
  () => camaraJugador.alternarSeguimiento(),
);
ajustes.actualizar(camaraJugador.modo(), camaraJugador.seguir());

// La tecla V alterna con la vista libre de la S02 (para revisar el
// circuito sin jugarlo). Mientras se está en libre, el personaje no
// recibe intención y se queda quieto.
const modos = crearModosDeVista({
  camara,
  lienzo: renderer.domElement,
  ayudaJugador,
  ayudaVuelo,
});

// Al cambiar el tamaño de la ventana se redibuja todo: si no, la imagen se
// deforma (criterio de terminado en AGENTS.md §12).
window.addEventListener('resize', () => {
  const ancho = contenedor.clientWidth;
  const alto = contenedor.clientHeight;
  renderer.setSize(ancho, alto);
  camara.aspect = ancho / alto;
  camara.updateProjectionMatrix();
});

/**
 * La entrada se lee UNA vez por fotograma y se comparte entre la lógica
 * (que puede dar 0, 1 o varios pasos fijos) y la cámara. Si se leyera dos
 * veces, `mirada` (el desplazamiento del ratón) se devolvería a cero en la
 * primera lectura y la cámara no se enteraría de que se movió el ratón.
 */
let entradaDelFotograma: Entrada | null = null;
const entradaEsteFotograma = (): Entrada => {
  if (entradaDelFotograma === null) {
    entradaDelFotograma = entrada.leer();
  }
  return entradaDelFotograma;
};

let primerFotograma = true;

arrancarBucle(
  () => {
    renderer.render(escena, camara);
    // Señal para herramientas/captura.mjs: el primer fotograma ya está
    // dibujado, así que la captura puede esperar esto en vez de dormir.
    if (primerFotograma) {
      primerFotograma = false;
      document.documentElement.dataset.listo = '1';
    }
  },
  (dt) => {
    // LÓGICA (paso fijo): reloj, intención → movimiento y físicas.
    // Se usa el reloj de la lógica y no el del navegador para que los
    // obstáculos y el jugador se muevan igual en cualquier equipo.
    pasoLogico(dt);
    if (!modos.esLibre()) {
      controlador.aplicar(entradaEsteFotograma(), camaraJugador.giro(), dt);
    }
    mundo.avanzar(dt);
  },
  (dtFotograma) => {
    // PRESENTACIÓN (una vez por fotograma, a tiempo real).
    nivel.animar(tiempoTranscurrido());
    const estado = controlador.estado();
    vista.sincronizar(estado);
    // Las animaciones avanzan con el tiempo REAL (no con el paso fijo):
    // dibujar más fotogramas no debe hacer correr a Tavi más rápido.
    vista.paso(dtFotograma);
    // En primera persona la cámara está DENTRO del cuerpo: si se dibuja,
    // se ven la nariz y la franja justo delante de la cara. En vista libre
    // sí se muestra, porque ahí se mira al personaje desde fuera.
    vista.grupo.visible = modos.esLibre() || camaraJugador.modo() === 'tercera';

    const intencion = entradaEsteFotograma();
    if (modos.esLibre()) {
      modos.actualizarLibre();
    } else {
      // La intención entera (ratón, Q/E y moverse): de ahí salen el giro
      // de la cámara y, si toca, el seguimiento del personaje.
      camaraJugador.actualizar(estado, intencion, dtFotograma);
    }
    // La mirada de este fotograma ya se usó: el siguiente se vuelve a leer.
    entradaDelFotograma = null;
  },
);
