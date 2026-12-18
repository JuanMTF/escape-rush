import { crearEscena } from './escena/escena';
import { arrancarBucle } from './escena/bucle';

const contenedor = document.getElementById('juego');
if (contenedor === null) {
  throw new Error('Falta el contenedor #juego en index.html');
}

const { renderer, escena, camara } = crearEscena(contenedor);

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
    // Aquí se situarán cámara y objetos según la lógica (desde la S03).
  },
);
