import { arrancarBucle } from './escena/bucle';
import { crearCamaraVuelo } from './escena/camara-vuelo';
import { crearEscena } from './escena/escena';
import { construirNivel } from './mapa/cargador';
import { NIVEL_1 } from './mapa/nivel-1';
import { tiempoTranscurrido } from './partida/logica';
import { mostrarAyudaVuelo } from './ui/ayuda-vuelo';

const contenedor = document.getElementById('juego');
if (contenedor === null) {
  throw new Error('Falta el contenedor #juego en index.html');
}

// El nivel es un dato: solo números. El cargador lo convierte en mallas.
const nivel = construirNivel(NIVEL_1);

const { renderer, escena, camara } = crearEscena(
  contenedor,
  NIVEL_1.sombra.centro,
);
escena.add(nivel.grupo);

// Cada nivel propone desde dónde se ve mejor. En S02 es una vista aérea
// con la salida delante y la meta al fondo.
const { posicion, objetivo } = NIVEL_1.vista;
camara.position.set(posicion.x, posicion.y, posicion.z);
camara.lookAt(objetivo.x, objetivo.y, objetivo.z);

// Cámara de revisión: se sustituirá por la del personaje en la S03.
const vuelo = crearCamaraVuelo(camara, renderer.domElement);
mostrarAyudaVuelo(contenedor);

// Al cambiar el tamaño de la ventana se redibuja todo: si no, la imagen se
// deforma (criterio de terminado en AGENTS.md §12).
window.addEventListener('resize', () => {
  const ancho = contenedor.clientWidth;
  const alto = contenedor.clientHeight;
  renderer.setSize(ancho, alto);
  camara.aspect = ancho / alto;
  camara.updateProjectionMatrix();
});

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
  () => {
    // Se usa el reloj de la lógica (paso fijo) y no el del navegador
    // para que los obstáculos se muevan igual en cualquier equipo.
    nivel.animar(tiempoTranscurrido());
    vuelo.actualizar();
  },
);
