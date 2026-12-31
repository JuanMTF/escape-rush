import { arrancarBucle } from './escena/bucle';
import { crearCamaraJugador } from './escena/camara-jugador';
import { crearEscena } from './escena/escena';
import { crearModosDeVista } from './escena/modos';
import { CONFIG } from './config';
import { crearMundo } from './fisica/mundo';
import { crearNpcs } from './fisica/npcs';
import { crearObstaculos } from './fisica/obstaculos';
import { crearControladorJugador } from './jugador/controlador';
import { crearEntrada, type Entrada } from './jugador/entrada';
import { crearVistaJugador } from './jugador/vista';
import { sortearAzar } from './mapa/azar';
import { cargarModelos, construirNivel } from './mapa/cargador';
import { NIVEL_1 } from './mapa/nivel-1';
import { pasoLogico, tiempoTranscurrido } from './partida/logica';
import { esResbaladiza, golpeObstaculo } from './partida/peligros';
import {
  alcanzaCheckpoint,
  anotarCheckpoint,
  aplicarCaida,
  crearEstadoPartida,
  haCaido,
} from './partida/estado';
import { mostrarAjustesCamara } from './ui/ajustes';
import { mostrarAyudaJugador } from './ui/ayuda-jugador';
import { mostrarAyudaVuelo } from './ui/ayuda-vuelo';
import { mostrarHud } from './ui/hud';

const contenedor = document.getElementById('juego');
if (contenedor === null) {
  throw new Error('Falta el contenedor #juego en index.html');
}

// Los modelos GLB (rocas, árboles...) se leen de disco: se esperan aquí,
// antes de montar el nivel. El nivel sigue siendo solo datos.
const modelos = await cargarModelos();

// Los tiempos de los cruces y el SITIO de las piedras que caen se sortean
// al arrancar (petición del usuario 2026-12-20 y 2026-12-27: "que sea
// aleatorio"): mismos datos, ritmo y puntos de caída distintos en cada
// partida. Con la semilla guardada, la carrera se puede repetir igual
// (ver `mapa/azar.ts`).
// Los DATOS se guardan aparte: las físicas y las reglas leen de ahí
// (S04), porque `construirNivel` solo devuelve lo dibujado.
const datosNivel = sortearAzar(NIVEL_1, Date.now());
const nivel = construirNivel(datosNivel, modelos);

const { renderer, escena, camara } = crearEscena(
  contenedor,
  NIVEL_1.sombra.centro,
);
escena.add(nivel.grupo);

// Mundo de físicas con el suelo y los muros del nivel (S03, Rapier).
const mundo = await crearMundo(NIVEL_1);

// S04: un cuerpo cinemático por cada obstáculo que se mueve. La posición
// la dicta `trayectorias.ts`, la misma función que `cargador.ts` usa para
// dibujarlos: choque e imagen no se pueden desincronizar.
const obstaculos = crearObstaculos(mundo.mundo, datosNivel);

// S04/P4b: un cuerpo cinemático por cada NPC que pasea. Su posición la
// dicta el MISMO estado de paseo que `cargador.ts` usa para dibujarlo:
// choque e imagen no se pueden desincronizar (igual que los obstáculos).
const npcs = crearNpcs(mundo.mundo, datosNivel);

// El jugador empieza sobre el disco de salida: los datos lo traen como
// marca de tipo 'salida' y ahí están sus pies. Se copia a una constante
// ya comprobada para que las funciones de más abajo no tengan que volver
// a mirar si existe (`find` devuelve `undefined` y TS no recuerda el
// chequeo dentro de otra función).
const marcaSalida = datosNivel.marcas.find((marca) => marca.tipo === 'salida');
if (marcaSalida === undefined) {
  throw new Error(`El nivel ${datosNivel.id} no tiene marca de salida`);
}
const posicionSalida = marcaSalida.posicion;

const controlador = crearControladorJugador(mundo, posicionSalida);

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

// S04: estado de la carrera (vidas y checkpoint), marcador en pantalla y
// superficies resbaladizas marcadas en los datos del nivel.
const hud = mostrarHud(contenedor);
let estadoPartida = crearEstadoPartida(posicionSalida);
hud.actualizar(estadoPartida.vidas);
const resbaladizas = datosNivel.estructura.filter(
  (caja) => caja.resbaladiza === true,
);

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

/**
 * Reglas de peligro de este paso fijo (S04): caída al vacío, rocas que
 * matan, empuje de lo que cruza y checkpoints. La decisión es pura
 * (`partida/estado.ts` y `partida/peligros.ts`, probadas con Vitest);
 * aquí solo se aplica al jugador y a la cámara.
 */
function resolverPeligros(): void {
  const jugador = controlador.estado();

  if (haCaido(jugador.posicion)) {
    perderVida('¡Te has caído al vacío!');
    return;
  }

  for (const caja of datosNivel.obstaculos) {
    const golpe = golpeObstaculo(caja, tiempoTranscurrido(), jugador.posicion);
    if (golpe.reaccion === 'muerte') {
      perderVida('¡La roca te ha caído encima!');
      return;
    }
    if (golpe.reaccion === 'empujon' && golpe.direccion !== null) {
      controlador.empujar(golpe.direccion, CONFIG.empujeObstaculo);
    }
  }

  for (const marca of datosNivel.marcas) {
    if (!alcanzaCheckpoint(jugador.posicion, marca, marca.radio)) continue;
    const antes = estadoPartida.idCheckpoint;
    estadoPartida = anotarCheckpoint(estadoPartida, marca);
    if (estadoPartida.idCheckpoint !== antes) {
      hud.aviso('¡Checkpoint alcanzado!');
    }
  }
}

/**
 * Aplica una muerte (caída o roca): quita una vida, reaparece donde toque
 * y recoloca la cámara en el acto (si no, volaría por todo el mapa).
 *
 * @param motivo frase que se enseña en el aviso
 */
function perderVida(motivo: string): void {
  const caida = aplicarCaida(estadoPartida, posicionSalida);
  estadoPartida = caida.estado;
  controlador.reubicar(caida.reapareceEn);
  camaraJugador.situar(controlador.estado());
  hud.actualizar(estadoPartida.vidas);
  hud.aviso(
    caida.reiniciado
      ? `${motivo} Sin vidas: vuelves a la salida.`
      : `${motivo} Pierdes una vida.`,
  );
}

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
    // LÓGICA (paso fijo): reloj, peligros, intención → movimiento y físicas.
    // Se usa el reloj de la lógica y no el del navegador para que los
    // obstáculos y el jugador se muevan igual en cualquier equipo.
    pasoLogico(dt);
    // Los obstáculos se colocan en su sitio ANTES de dar el paso: la
    // posición sale del mismo reloj que `nivel.animar` usa para dibujarlos.
    obstaculos.sincronizar(tiempoTranscurrido());
    // Los NPCs se colocan en su sitio con el paseo ya avanzado por
    // `nivel.animar`: mismos números que los que se dibujan.
    npcs.sincronizar(nivel.paseos);
    if (!modos.esLibre()) {
      resolverPeligros();
      // La losa mojada resbala: arranca y frena con menos aceleración.
      const jugador = controlador.estado();
      const resbala = resbaladizas.some((caja) =>
        esResbaladiza(jugador.posicion, caja),
      );
      controlador.aplicar(
        entradaEsteFotograma(),
        camaraJugador.giro(),
        dt,
        resbala ? CONFIG.aceleracionResbaladiza : CONFIG.aceleracionJugador,
      );
    }
    mundo.avanzar(dt);
  },
  (dtFotograma) => {
    // PRESENTACIÓN (una vez por fotograma, a tiempo real).
    nivel.animar(tiempoTranscurrido());
    const estado = controlador.estado();
    vista.sincronizar(estado, dtFotograma);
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
