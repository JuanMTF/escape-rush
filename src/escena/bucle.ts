import { CONFIG } from '../config';
import { pasoLogico } from '../partida/logica';

/**
 * Bucle principal a PASO FIJO de 1/60 s.
 *
 * Por qué no multiplicar por el `dt` del fotograma: los navegadores entregan
 * fotogramas irregulares (30, 60, 144 fps...). Si la lógica dependiera de ese
 * dt, un mismo salto duraría distinto en cada PC. Aquí la lógica avanza siempre
 * trozos de 1/60 s y el dibujo se hace con lo que haya (AGENTS.md §3).
 *
 * @param dibujar llamada para pintar un fotograma (normalmente renderer.render)
 * @param actualizarVista llamada tras la lógica, para situar cámara/objetos
 */
export function arrancarBucle(
  dibujar: () => void,
  actualizarVista: () => void,
): void {
  let acumulado = 0;
  let instanteAnterior: number | null = null;

  const fotograma = (instanteAhora: number): void => {
    // Se pide el siguiente fotograma PRIMERO (recomendación de MDN): así
    // sigue habiendo agenda aunque este fotograma se pase de tiempo.
    requestAnimationFrame(fotograma);

    // El primer fotograma solo fija el reloj: los navegadores esperan
    // varios frames antes de arrancar y ese tiempo no es tiempo de juego.
    if (instanteAnterior === null) {
      instanteAnterior = instanteAhora;
    } else {
      const transcurrido = Math.min(
        (instanteAhora - instanteAnterior) / 1000,
        CONFIG.tiempoMaximoPorFotograma,
      );
      instanteAnterior = instanteAhora;
      acumulado += transcurrido;

      let pasos = 0;
      while (
        acumulado >= CONFIG.pasoFijo &&
        pasos < CONFIG.maxPasosPorFotograma
      ) {
        pasoLogico(CONFIG.pasoFijo);
        acumulado -= CONFIG.pasoFijo;
        pasos += 1;
      }
      // Si el navegador se frena mucho, el tiempo sobrante se descarta:
      // mejor ir un poco lento que acumular retraso sin fin (espiral de
      // la muerte).
      if (pasos === CONFIG.maxPasosPorFotograma) {
        acumulado = 0;
      }
    }

    actualizarVista();
    dibujar();
  };

  requestAnimationFrame(fotograma);
}
